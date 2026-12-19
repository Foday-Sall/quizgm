package gm.quiz.quiz;

import lombok.RequiredArgsConstructor;
import gm.quiz.auth.Forms;
import gm.quiz.web.ApiException;
import jakarta.validation.constraints.Min;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Positive;
import jakarta.validation.constraints.Size;
import java.util.ArrayList;
import java.util.HashSet;
import java.util.List;
import java.util.Set;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Server-side grading: score, hearts, XP and streak are worked out here, never trusted from the browser. */
@RequiredArgsConstructor
@Service
public class Grading {

    private static final String INCOMPLETE = "That quiz result is incomplete.";
    private static final String INVALID_QUESTIONS = "That quiz contains invalid questions.";
    private static final String INVALID_ANSWER = "That quiz contains an invalid answer.";

    public record Request(
            @NotNull(message = INCOMPLETE) @Size(min = 1, max = 100, message = INCOMPLETE)
                    List<@NotNull(message = INVALID_QUESTIONS) @Positive(message = INVALID_QUESTIONS) Long> questionIds,
            @NotNull(message = INCOMPLETE) @Size(min = 1, max = 100, message = INCOMPLETE)
                    List<@NotNull(message = INVALID_ANSWER) @Min(value = -2, message = INVALID_ANSWER) Integer> answers,
            String kind, Long paperId, String subject, String topicId, String mode, String title) {}

    public record Graded(Integer answer, String explanation) {}

    public record Result(int score, int total, int ungradedCount, List<Graded> questions, boolean streakIncreased,
            Progress.View progress, long attemptId, String completedAt) {}

    private static final Set<String> MODES = Set.of("topic", "past-paper", "practice");

    private final Questions questions;
    private final PlayState playState;
    private final Progress progress;
    private final Quiz.Repo quizzes;
    private final Paper.Repo papers;
    private final Attempt.Repo attempts;

    @Transactional
    public Result grade(long userId, Request r) {
        var ids = r.questionIds();
        var answers = r.answers();
        if (ids.size() != answers.size()) throw invalid(INCOMPLETE);
        if (new HashSet<>(ids).size() != ids.size()) throw invalid(INVALID_QUESTIONS);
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
            if (answer >= row.options().size()) throw invalid(INVALID_ANSWER);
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
        String title = r.title() == null ? "Quiz" : r.title();
        String topicId = scope.topicId();
        Long quizId = 0L;
        if (scope.paper()) {
            title = papers.findByIdAndSubject(scope.paperId(), scope.subject()).orElseThrow(() -> invalid("That paper could not be found.")).title;
            topicId = "";
            mode = "past-paper";
        } else if (!topicId.isEmpty()) {
            var quiz = quizzes.findBySubjectAndTopicId(scope.subject(), topicId).orElseThrow(() -> invalid("That topic could not be found."));
            quizId = quiz.id;
            title = quiz.title;
        } else if (!quizzes.existsBySubject(scope.subject())) {
            throw invalid("That subject could not be found.");
        }

        PlayerProgress current = progress.lockCurrent(userId);
        if (current.hearts < 1) throw new ApiException(429, "quizgm_no_hearts", "Wait for a heart to refill before starting another quiz.");
        boolean streakIncreased = !progress.today().equals(current.lastPlayed);
        var saved = attempts.save(new Attempt(userId, quizId, scope.subject(), topicId, Forms.text(title, 160), mode, score, known));
        progress.applyGrade(current, score, wrong, known, topicId);
        attempts.keepOnly(userId, attempts.findTop30ByUserIdOrderByCreatedAtDescIdDesc(userId).stream().map(a -> a.id).toList());
        playState.forget(userId, scope.kind(), ids);
        return new Result(score, known, ids.size() - known, graded, streakIncreased, progress.read(userId), saved.id,
                Progress.iso(saved.createdAt));
    }

    private static ApiException invalid(String message) {
        return ApiException.bad("quizgm_invalid_attempt", message);
    }
}
