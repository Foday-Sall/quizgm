package gm.quiz.quiz;

import gm.quiz.auth.Player;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.Map;
import java.util.stream.IntStream;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Answer checks, the 50:50 lifeline and grading, only for questions served to this player. */
@RestController
@RequestMapping("/api/quiz")
public class PlayController {

    public record Ask(Long questionId, Integer choice, String kind, Long paperId, String subject, String topicId) {
        Questions.Scope scope() {
            return Questions.Scope.of(kind, paperId, subject, topicId);
        }
    }

    public record CheckReply(Boolean correct, Integer answer, String explanation) {}

    private final Questions questions;
    private final PlayState playState;
    private final Grading grading;
    private final Limits limits;

    PlayController(Questions questions, PlayState playState, Grading grading, Limits limits) {
        this.questions = questions;
        this.playState = playState;
        this.grading = grading;
        this.limits = limits;
    }

    @PostMapping("/check")
    public CheckReply check(@AuthenticationPrincipal Player player, @RequestBody Ask ask) {
        limits.requireUser(player.id(), "answer-check", 60, Duration.ofMinutes(1), "Too many answer checks. Please slow down.");
        if (ask.questionId() == null || ask.questionId() < 1 || ask.choice() == null || ask.choice() < 0) {
            throw ApiException.bad("rest_invalid_param", "Some of the details sent were not valid.");
        }
        var scope = ask.scope();
        var row = questions.find(scope, List.of(ask.questionId())).get(ask.questionId());
        if (row == null) throw ApiException.bad("quizgm_invalid_question", "That question could not be checked.");
        if (ask.choice() >= row.options().size()) throw ApiException.bad("quizgm_invalid_choice", "Choose one of the listed answers.");
        playState.lockChoice(player.id(), scope.kind(), ask.questionId(), ask.choice());
        if (row.answer() == null) return new CheckReply(null, null, "");
        return new CheckReply(ask.choice().equals(row.answer()), row.answer(), row.explanation() == null ? "" : row.explanation());
    }

    @PostMapping("/half")
    public Map<String, Object> half(@AuthenticationPrincipal Player player, @RequestBody Ask ask) {
        limits.requireUser(player.id(), "quiz-half", 6, Duration.ofMinutes(1), "Too many lifeline requests.");
        if (ask.questionId() == null || ask.questionId() < 1) throw ApiException.bad("rest_invalid_param", "Some of the details sent were not valid.");
        var scope = ask.scope();
        var row = questions.find(scope, List.of(ask.questionId())).get(ask.questionId());
        if (row == null) throw ApiException.bad("quizgm_invalid_question", "That question could not be found.");
        if (row.options().size() < 3) throw ApiException.bad("quizgm_invalid_question", "This question has too few options for that lifeline.");
        if (row.answer() == null) {
            throw new ApiException(409, "quizgm_unavailable_lifeline", "A 50:50 lifeline is not available because this question has no supplied answer key.");
        }
        var wrong = new ArrayList<>(IntStream.range(0, row.options().size()).filter(i -> i != row.answer()).boxed().toList());
        Collections.shuffle(wrong);
        return Map.of("choices", playState.hint(player.id(), scope.kind(), ask.questionId(), wrong.subList(0, 2)));
    }

    @PostMapping("/grade")
    public Grading.Result grade(@AuthenticationPrincipal Player player, @RequestBody Grading.Request request) {
        limits.requireUser(player.id(), "quiz-grade", 1, Duration.ofSeconds(5), "Please wait a few seconds before submitting another result.");
        return grading.grade(player.id(), request);
    }
}
