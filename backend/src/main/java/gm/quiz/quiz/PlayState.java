package gm.quiz.quiz;

import gm.quiz.web.ApiException;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Questions served to each player, their locked first choice and their 50:50 pair. */
@Component
public class PlayState {

    private final JdbcClient db;
    private final JdbcTemplate jdbc;

    PlayState(JdbcClient db, JdbcTemplate jdbc) {
        this.db = db;
        this.jdbc = jdbc;
    }

    /** A re-served question starts again with no choice and no hint. Keeps the newest 200 per player, for a day. */
    public void remember(long userId, String kind, List<Long> ids) {
        if (ids.isEmpty()) return;
        jdbc.batchUpdate("INSERT INTO served (user_id, kind, question_id) VALUES (?, ?, ?) "
                + "ON CONFLICT (user_id, kind, question_id) DO UPDATE SET choice = NULL, hint = NULL, served_at = now()",
                ids, 200, (ps, id) -> {
                    ps.setLong(1, userId);
                    ps.setString(2, kind);
                    ps.setLong(3, id);
                });
        db.sql("DELETE FROM served WHERE user_id = :u AND (served_at < now() - interval '1 day' OR served_at < "
                + "(SELECT served_at FROM served WHERE user_id = :u ORDER BY served_at DESC LIMIT 1 OFFSET 199))")
                .param("u", userId).update();
    }

    /** The first checked choice is locked, so grading must match it. */
    public void lockChoice(long userId, String kind, long questionId, int choice) {
        int changed = db.sql("UPDATE served SET choice = ? WHERE user_id = ? AND kind = ? AND question_id = ? AND (choice IS NULL OR choice = ?)")
                .params(choice, userId, kind, questionId, choice).update();
        if (changed == 1) return;
        boolean served = db.sql("SELECT EXISTS (SELECT 1 FROM served WHERE user_id = ? AND kind = ? AND question_id = ?)")
                .params(userId, kind, questionId).query(Boolean.class).single();
        throw served ? new ApiException(409, "quizgm_already_answered", "You already answered this question.") : notServed();
    }

    /** The 50:50 pair is fixed the first time, so asking again reveals nothing more. */
    public List<Integer> hint(long userId, String kind, long questionId, List<Integer> pick) {
        String csv = pick.stream().map(String::valueOf).collect(Collectors.joining(","));
        String saved = db.sql("UPDATE served SET hint = COALESCE(hint, ?) WHERE user_id = ? AND kind = ? AND question_id = ? RETURNING hint")
                .params(csv, userId, kind, questionId).query(String.class).optional().orElseThrow(PlayState::notServed);
        return Arrays.stream(saved.split(",")).map(Integer::valueOf).toList();
    }

    /** Locks the served rows for grading: question id to locked choice (null when never checked). */
    public Map<Long, Integer> lockForGrade(long userId, String kind, Collection<Long> ids) {
        var choices = new HashMap<Long, Integer>();
        db.sql("SELECT question_id, choice FROM served WHERE user_id = :u AND kind = :k AND question_id IN (:ids) FOR UPDATE")
                .param("u", userId).param("k", kind).param("ids", ids)
                .query(rs -> {
                    int choice = rs.getInt(2);
                    // wasNull() reports on the last column read, so check it before reading another.
                    Integer locked = rs.wasNull() ? null : choice;
                    choices.put(rs.getLong(1), locked);
                });
        return choices;
    }

    public void forget(long userId, String kind, Collection<Long> ids) {
        db.sql("DELETE FROM served WHERE user_id = :u AND kind = :k AND question_id IN (:ids)")
                .param("u", userId).param("k", kind).param("ids", ids).update();
    }

    static ApiException notServed() {
        return ApiException.bad("quizgm_not_served", "That question is not part of an active quiz.");
    }
}
