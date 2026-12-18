package gm.quiz.quiz;

import gm.quiz.auth.Forms;
import gm.quiz.web.ApiException;
import java.time.OffsetDateTime;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Server-side grading: score, hearts, XP and streak are worked out here, never trusted from the browser. */
@Service
public class Grading {

    public record Request(List<Long> questionIds, List<Integer> answers, String kind, Long paperId, String subject, String topicId,
            String mode, String title) {}

    public record Graded(Integer answer, String explanation) {}

    public record Result(int score, int total, int ungradedCount, List<Graded> questions, boolean streakIncreased,
            Progress.View progress, long attemptId, String completedAt) {}

    private record Saved(long id, OffsetDateTime createdAt) {}

    private record Quiz(long id, String title) {}

    private static final Set<String> MODES = Set.of("topic", "past-paper", "practice");

    private final Questions questions;
    private final PlayState playState;
    private final Progress progress;
    private final JdbcClient db;

    Grading(Questions questions, PlayState playState, Progress progress, JdbcClient db) {
        this.questions = questions;
        this.playState = playState;
        this.progress = progress;
        this.db = db;
    }

    @Transactional
    public Result grade(long userId, Request r) {
        var ids = r.questionIds();
        var answers = r.answers();
        if (ids == null || answers == null || ids.isEmpty() || ids.size() > 100 || ids.size() != answers.size()) {
            throw invalid("That quiz result is incomplete.");
        }
        if (ids.stream().anyMatch(id -> id == null || id < 1) || new HashSet<>(ids).size() != ids.size()) {
            throw invalid("That quiz contains invalid questions.");
        }
        var scope = Questions.Scope.of(r.kind(), r.paperId(), r.subject(), r.topicId());
        var served = playState.lockForGrade(userId, scope.kind(), ids);
        var rows = questions.find(scope, ids);
        if (!served.keySet().containsAll(ids)) throw invalid("That quiz is out of date. Start a new quiz.");
        if (rows.size() != ids.size()) throw invalid("Some questions do not belong to this quiz.");

        int score = 0, wrong = 0, skipped = 0, known = 0;
        var graded = new ArrayList<Graded>();
        for (int i = 0; i < ids.size(); i++) {
            var row = rows.get(ids.get(i));
            Integer answer = answers.get(i);
            // -1 means unanswered, -2 means skipped.
            if (answer == null || answer < -2 || answer >= row.options().size()) throw invalid("That quiz contains an invalid answer.");
            Integer locked = served.get(ids.get(i));
            if (locked != null && !locked.equals(answer)) throw invalid("Your answers do not match the questions you checked.");
            if (row.answer() != null) known++;
            if (answer == -2) skipped++;
            else if (answer != -1 && row.answer() != null) {
                if (answer.equals(row.answer())) score++;
                else wrong++;
            }
            graded.add(new Graded(row.answer(), row.explanation() == null ? "" : row.explanation()));
        }
        if (skipped > 3) throw invalid("The quiz skip limit was exceeded.");

        String mode = MODES.contains(r.mode()) ? r.mode() : "topic";
        String title = Forms.text(r.title() == null ? "Quiz" : r.title(), 160);
        String topicId = scope.topicId();
        Long quizId = 0L;
        if (scope.paper()) {
            title = db.sql("SELECT title FROM papers WHERE id = ? AND subject = ?").params(scope.paperId(), scope.subject())
                    .query(String.class).optional().orElseThrow(() -> invalid("That paper could not be found."));
            topicId = "";
            mode = "past-paper";
        } else if (!topicId.isEmpty()) {
            var quiz = db.sql("SELECT id, title FROM quizzes WHERE subject = ? AND topic_id = ?").params(scope.subject(), topicId)
                    .query(Quiz.class).optional().orElseThrow(() -> invalid("That topic could not be found."));
            quizId = quiz.id();
            title = quiz.title();
        } else if (!db.sql("SELECT EXISTS (SELECT 1 FROM quizzes WHERE subject = ?)").param(scope.subject()).query(Boolean.class).single()) {
            throw invalid("That subject could not be found.");
        }
        title = Forms.text(title, 160);

        var current = progress.lockCurrent(userId);
        if (current.hearts() < 1) throw new ApiException(429, "quizgm_no_hearts", "Wait for a heart to refill before starting another quiz.");
        boolean streakIncreased = !progress.today().equals(current.lastPlayed());
        var saved = db.sql("INSERT INTO attempts (user_id, quiz_id, subject, topic_id, title, mode, score, total_questions) "
                        + "VALUES (?, ?, ?, ?, ?, ?, ?, ?) RETURNING id, created_at")
                .params(userId, quizId, scope.subject(), topicId, title, mode, score, known).query(Saved.class).single();
        progress.applyGrade(current, score, wrong, known, topicId);
        db.sql("DELETE FROM attempts WHERE user_id = :u AND id NOT IN "
                + "(SELECT id FROM attempts WHERE user_id = :u ORDER BY created_at DESC, id DESC LIMIT 30)").param("u", userId).update();
        playState.forget(userId, scope.kind(), ids);
        return new Result(score, known, ids.size() - known, graded, streakIncreased, progress.read(userId), saved.id(),
                Progress.iso(saved.createdAt()));
    }

    private static ApiException invalid(String message) {
        return ApiException.bad("quizgm_invalid_attempt", message);
    }
}
