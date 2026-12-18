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
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.jdbc.core.simple.JdbcClient;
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

    public record PaperQuestion(long id, int year, Integer number, String section, String instruction, String question,
            List<Object> options, Passage passage, String image, boolean answerKnown) {}

    @JsonInclude(JsonInclude.Include.NON_NULL)
    public record TopicQuestion(long id, String q, List<Object> options, Integer answer, String explanation) {}

    private static final CacheControl TEN_MINUTES = CacheControl.maxAge(Duration.ofMinutes(10)).cachePrivate();

    private final ContentService content;
    private final Questions questions;
    private final PlayState playState;
    private final Limits limits;
    private final JdbcClient db;

    ContentController(ContentService content, Questions questions, PlayState playState, Limits limits, JdbcClient db) {
        this.content = content;
        this.questions = questions;
        this.playState = playState;
        this.limits = limits;
        this.db = db;
    }

    @GetMapping("/subjects")
    public ResponseEntity<List<ContentService.Subject>> subjects() {
        return ResponseEntity.ok().cacheControl(TEN_MINUTES).body(content.subjects());
    }

    @GetMapping("/papers/paper-list")
    public ResponseEntity<List<ContentService.Paper>> paperList(@RequestParam(defaultValue = "") String subject) {
        String key = Questions.key(subject);
        if (key.isEmpty()) throw ApiException.bad("quizgm_no_subject", "Choose a subject first.");
        return ResponseEntity.ok().cacheControl(TEN_MINUTES).body(content.papersBySubject().getOrDefault(key, List.of()));
    }

    @GetMapping("/papers/paper-questions")
    public List<PaperQuestion> paperQuestions(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "0") String paper) {
        slowDown(player);
        String key = Questions.key(subject);
        long paperId = number(paper, 0);
        if (key.isEmpty() || paperId <= 0) throw ApiException.bad("quizgm_no_paper", "Choose a paper first.");
        int year = db.sql("SELECT year FROM papers WHERE id = ? AND subject = ?").params(paperId, key).query(Integer.class).optional()
                .orElseThrow(() -> new ApiException(404, "quizgm_paper_not_found", "That paper could not be found."));
        var list = db.sql("SELECT id, number, section, instruction, question, options::text, passage_id, passage_section, passage_text, image, "
                        + "answer IS NOT NULL FROM paper_questions WHERE paper_id = ? ORDER BY position, id")
                .param(paperId)
                .query((rs, n) -> {
                    int number = rs.getInt(2);
                    Integer num = rs.wasNull() ? null : number;
                    String passageText = rs.getString(9);
                    var passage = passageText == null ? null : new Passage(rs.getInt(7), text(rs.getString(8)), passageText);
                    return new PaperQuestion(rs.getLong(1), year, num, text(rs.getString(3)), text(rs.getString(4)), rs.getString(5),
                            questions.options(rs.getString(6)), passage, rs.getString(10), rs.getBoolean(11));
                }).list();
        playState.remember(player.id(), "paper", list.stream().map(PaperQuestion::id).toList());
        return list;
    }

    @GetMapping("/quiz/questions")
    public List<TopicQuestion> topicQuestions(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "") String topic, @RequestParam(defaultValue = "8") String count) {
        return serve(player, subject, topic, count, false);
    }

    @GetMapping("/quiz/practice")
    public List<TopicQuestion> practice(@AuthenticationPrincipal Player player, @RequestParam(defaultValue = "") String subject,
            @RequestParam(defaultValue = "") String topic, @RequestParam(defaultValue = "8") String count) {
        return serve(player, subject, topic, count, true);
    }

    /** Starts at a random id and reads forward (wrapping round), so no ORDER BY random() over the whole table. */
    private List<TopicQuestion> serve(Player player, String subject, String topic, String count, boolean withKeys) {
        slowDown(player);
        var scope = Questions.Scope.of("topic", null, subject, topic);
        if (scope.subject().isEmpty()) throw ApiException.bad("quizgm_no_subject", "Choose a subject first.");
        int size = (int) Math.min(20, Math.max(1, number(count, 8) == 0 ? 8 : number(count, 8)));
        long max = db.sql("SELECT COALESCE(MAX(id), 0) FROM questions").query(Long.class).single();
        if (max == 0) return List.of();
        long start = ThreadLocalRandom.current().nextLong(1, max + 1);
        var rows = new ArrayList<>(pick(scope, ">=", start, size, withKeys));
        if (rows.size() < size) rows.addAll(pick(scope, "<", start, size - rows.size(), withKeys));
        Collections.shuffle(rows);
        playState.remember(player.id(), "topic", rows.stream().map(TopicQuestion::id).toList());
        return rows;
    }

    private List<TopicQuestion> pick(Questions.Scope scope, String op, long start, int limit, boolean withKeys) {
        String sql = "SELECT q.id, q.question, q.options::text, q.answer, q.explanation FROM questions q JOIN quizzes z ON z.id = q.quiz_id"
                + " WHERE z.subject = :subject" + (scope.topicId().isEmpty() ? "" : " AND z.topic_id = :topic")
                + " AND q.id " + op + " :start ORDER BY q.id LIMIT :limit";
        return db.sql(sql).param("subject", scope.subject()).param("topic", scope.topicId()).param("start", start).param("limit", limit)
                .query((rs, n) -> new TopicQuestion(rs.getLong(1), rs.getString(2), questions.options(rs.getString(3)),
                        withKeys ? rs.getInt(4) : null, withKeys ? text(rs.getString(5)) : null))
                .list();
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
