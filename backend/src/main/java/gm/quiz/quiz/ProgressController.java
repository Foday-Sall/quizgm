package gm.quiz.quiz;

import gm.quiz.auth.Player;
import gm.quiz.web.Limits;
import java.time.Duration;
import java.time.OffsetDateTime;
import java.util.List;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.transaction.support.TransactionTemplate;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Progress, the exam-system preference and the recent attempt history (written only by grading). */
@RestController
@RequestMapping("/api")
public class ProgressController {

    public record Attempt(String id, String subject, String topicId, String title, String mode, int score, int totalQuestions,
            String completedAt) {}

    private final Progress progress;
    private final Limits limits;
    private final TransactionTemplate tx;
    private final JdbcClient db;

    ProgressController(Progress progress, Limits limits, TransactionTemplate tx, JdbcClient db) {
        this.progress = progress;
        this.limits = limits;
        this.tx = tx;
        this.db = db;
    }

    @GetMapping("/progress")
    public Progress.View read(@AuthenticationPrincipal Player player) {
        return progress.read(player.id());
    }

    @PutMapping("/progress")
    public Progress.View write(@AuthenticationPrincipal Player player, @RequestBody(required = false) Map<String, Object> body) {
        limits.requireUser(player.id(), "progress-preference", 1, Duration.ofSeconds(5), "Please wait a few seconds before saving again.");
        Object asked = body == null ? null : body.get("examSystem");
        String exam = "wassce".equals(asked) ? "wassce" : "gabece";
        tx.executeWithoutResult(s -> {
            progress.lockCurrent(player.id());
            progress.setExamSystem(player.id(), exam);
        });
        return progress.read(player.id());
    }

    @GetMapping("/attempts")
    public List<Attempt> attempts(@AuthenticationPrincipal Player player) {
        return db.sql("SELECT id, subject, topic_id, title, mode, score, total_questions, created_at FROM attempts "
                        + "WHERE user_id = ? ORDER BY created_at DESC, id DESC LIMIT 30")
                .param(player.id())
                .query((rs, n) -> new Attempt(rs.getString(1), rs.getString(2), rs.getString(3).isEmpty() ? null : rs.getString(3),
                        rs.getString(4), rs.getString(5), rs.getInt(6), rs.getInt(7), Progress.iso(rs.getObject(8, OffsetDateTime.class))))
                .list();
    }
}
