package gm.quiz.quiz;

import com.fasterxml.jackson.annotation.JsonInclude;
import gm.quiz.auth.Player;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import java.time.Duration;
import java.util.ArrayList;
import java.util.Collections;
import java.util.List;
import java.util.concurrent.ThreadLocalRandom;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** Read-only quiz content. Topic quizzes and papers never include answer keys; practice does, so phones can check offline. */
@RestController
@RequestMapping("/api")
public class ContentController {

    public record Passage(int id, String section, String text) {}

    public record PaperQuestionView(long id, int year, Integer number, String section, String instruction, String question,
            List<Object> options, Passage passage, String image, boolean answerKnown) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record TopicQuestionView(long id, String q, List<Object> options, Integer answer, String explanation) {}

    private static final CacheControl TEN_MINUTES = CacheControl.maxAge(Duration.ofMinutes(10)).cachePrivate();

    private final ContentService content;
    private final Question.Repo questions;
    private final Paper.Repo papers;
    private final PaperQuestion.Repo paperQuestions;
    private final PlayState playState;
    private final Limits limits;

    ContentController(ContentService content, Question.Repo questions, Paper.Repo papers, PaperQuestion.Repo paperQuestions,
            PlayState playState, Limits limits) {
        this.content = content;
        this.questions = questions;
        this.papers = papers;
        this.paperQuestions = paperQuestions;
        this.playState = playState;
        this.limits = limits;
    }

    @GetMapping("/subjects")
    public ResponseEntity<List<ContentService.Subject>> subjects() {
        return ResponseEntity.ok().cacheControl(TEN_MINUTES).body(content.subjects());
    }

    @GetMapping("/papers/paper-list")
    public ResponseEntity<List<ContentService.PaperCard>> paperList(@RequestParam(defaultValue = "") String subject) {
        String key = Questions.key(subject);
        if (key.isEmpty()) throw ApiException.bad("quizgm_no_subject", "Choose a subject first.");
        return ResponseEntity.ok().cacheControl(TEN_MINUTES).body(content.papersBySubject().getOrDefault(key, List.of()));
    }

    @GetMapping("/papers/paper-questions")
    public List<PaperQuestionView> paperQuestions(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "0") String paper) {
        slowDown(player);
        String key = Questions.key(subject);
        long paperId = number(paper, 0);
        if (key.isEmpty() || paperId <= 0) throw ApiException.bad("quizgm_no_paper", "Choose a paper first.");
        int year = papers.findByIdAndSubject(paperId, key)
                .orElseThrow(() -> new ApiException(404, "quizgm_paper_not_found", "That paper could not be found.")).year;
        var list = paperQuestions.findByPaperIdOrderByPositionAscIdAsc(paperId).stream()
                .map(q -> new PaperQuestionView(q.id, year, q.number, text(q.section), text(q.instruction), q.question,
                        Questions.options(q.options), q.passageText == null ? null : new Passage(q.passageId == null ? 0 : q.passageId,
                        text(q.passageSection), q.passageText), q.image, q.answer != null))
                .toList();
        playState.remember(player.id(), "paper", list.stream().map(PaperQuestionView::id).toList());
        return list;
    }

    @GetMapping("/quiz/questions")
    public List<TopicQuestionView> topicQuestions(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "") String topic, @RequestParam(defaultValue = "8") String count) {
        return serve(player, subject, topic, count, false);
    }

    @GetMapping("/quiz/practice")
    public List<TopicQuestionView> practice(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "") String topic, @RequestParam(defaultValue = "8") String count) {
        return serve(player, subject, topic, count, true);
    }

    /** Starts at a random id and reads forward (wrapping round), so no ORDER BY random() over the whole table. */
    private List<TopicQuestionView> serve(Player player, String subject, String topic, String count, boolean withKeys) {
        slowDown(player);
        var scope = Questions.Scope.of("topic", null, subject, topic);
        if (scope.subject().isEmpty()) throw ApiException.bad("quizgm_no_subject", "Choose a subject first.");
        long asked = number(count, 8);
        int size = (int) Math.min(20, Math.max(1, asked == 0 ? 8 : asked));
        long max = questions.maxId();
        if (max == 0) return List.of();
        long start = ThreadLocalRandom.current().nextLong(1, max + 1);
        var rows = new ArrayList<>(questions.fromId(scope.subject(), scope.topicId(), start, PageRequest.of(0, size)));
        if (rows.size() < size) rows.addAll(questions.beforeId(scope.subject(), scope.topicId(), start, PageRequest.of(0, size - rows.size())));
        Collections.shuffle(rows);
        playState.remember(player.id(), "topic", rows.stream().map(q -> q.id).toList());
        return rows.stream().map(q -> new TopicQuestionView(q.id, q.question, Questions.options(q.options),
                withKeys ? q.answer : null, withKeys ? text(q.explanation) : null)).toList();
    }

    private void slowDown(Player player) {
        limits.requireUser(player.id(), "quiz-serve", 30, Duration.ofMinutes(1), "Too many quiz requests. Please slow down.");
    }

    private static long number(String value, long fallback) {
        try {
            return Math.abs(Long.parseLong(value.trim()));
        } catch (NumberFormatException e) {
            return fallback;
        }
    }

    private static String text(String value) {
        return value == null ? "" : value;
    }
}
