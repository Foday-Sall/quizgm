package gm.quiz.quiz;

import gm.quiz.web.ApiException;
import java.time.OffsetDateTime;
import java.util.Arrays;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.springframework.data.domain.PageRequest;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Questions served to each player, their locked first choice and their 50:50 pair. */
@Component
public class PlayState {

    private final Served.Repo served;

    PlayState(Served.Repo served) {
        this.served = served;
    }

    /** A re-served question starts again with no choice and no hint. Keeps the newest 200 per player, for a day. */
    @Transactional
    public void remember(long userId, String kind, List<Long> ids) {
        if (ids.isEmpty()) return;
        var now = OffsetDateTime.now();
        served.forget(userId, kind, ids);
        served.saveAll(ids.stream().map(id -> new Served(new Served.Key(userId, kind, id), now)).toList());
        served.flush();
        var dayAgo = now.minusDays(1);
        var oldestKept = served.newest(userId, PageRequest.of(199, 1)).stream().findFirst().orElse(dayAgo);
        served.forgetBefore(userId, oldestKept.isAfter(dayAgo) ? oldestKept : dayAgo);
    }

    /** The first checked choice is locked, so grading must match it. */
    @Transactional
    public void lockChoice(long userId, String kind, long questionId, int choice) {
        var key = new Served.Key(userId, kind, questionId);
        if (served.lockChoice(key, choice) == 1) return;
        throw served.existsById(key) ? new ApiException(409, "quizgm_already_answered", "You already answered this question.") : notServed();
    }

    /** The 50:50 pair is fixed the first time, so asking again reveals nothing more. */
    @Transactional
    public List<Integer> hint(long userId, String kind, long questionId, List<Integer> pick) {
        Served row = served.lockAll(userId, kind, List.of(questionId)).stream().findFirst().orElseThrow(PlayState::notServed);
        if (row.hint == null) row.hint = String.join(",", pick.stream().map(String::valueOf).toList());
        return Arrays.stream(row.hint.split(",")).map(Integer::valueOf).toList();
    }

    /** Locks the served rows for grading: question id to locked choice (null when never checked). Call inside a transaction. */
    public Map<Long, Integer> lockForGrade(long userId, String kind, Collection<Long> ids) {
        var choices = new HashMap<Long, Integer>();
        served.lockAll(userId, kind, ids).forEach(s -> choices.put(s.key.questionId(), s.choice));
        return choices;
    }

    public void forget(long userId, String kind, Collection<Long> ids) {
        served.forget(userId, kind, ids);
    }

    static ApiException notServed() {
        return ApiException.bad("quizgm_not_served", "That question is not part of an active quiz.");
    }
}
