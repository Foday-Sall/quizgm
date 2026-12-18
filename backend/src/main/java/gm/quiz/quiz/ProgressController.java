package gm.quiz.quiz;

import gm.quiz.auth.Player;
import gm.quiz.web.Limits;
import java.time.Duration;
import java.util.List;
import java.util.Map;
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

    public record AttemptView(String id, String subject, String topicId, String title, String mode, int score, int totalQuestions,
            String completedAt) {}

    private final Progress progress;
    private final Attempt.Repo attempts;
    private final Limits limits;
    private final TransactionTemplate tx;

    ProgressController(Progress progress, Attempt.Repo attempts, Limits limits, TransactionTemplate tx) {
        this.progress = progress;
        this.attempts = attempts;
        this.limits = limits;
        this.tx = tx;
    }

    @GetMapping("/progress")
    public Progress.View read(@AuthenticationPrincipal Player player) {
        return progress.read(player.id());
    }

    @PutMapping("/progress")
    public Progress.View write(@AuthenticationPrincipal Player player, @RequestBody(required = false) Map<String, Object> body) {
        limits.requireUser(player.id(), "progress-preference", 1, Duration.ofSeconds(5), "Please wait a few seconds before saving again.");
        String exam = body != null && "wassce".equals(body.get("examSystem")) ? "wassce" : "gabece";
        tx.executeWithoutResult(s -> progress.setExamSystem(progress.lockCurrent(player.id()), exam));
        return progress.read(player.id());
    }

    @GetMapping("/attempts")
    public List<AttemptView> attempts(@AuthenticationPrincipal Player player) {
        return attempts.findTop30ByUserIdOrderByCreatedAtDescIdDesc(player.id()).stream()
                .map(a -> new AttemptView(String.valueOf(a.id), a.subject, a.topicId == null || a.topicId.isEmpty() ? null : a.topicId,
                        a.title, a.mode, a.score, a.totalQuestions, Progress.iso(a.createdAt)))
                .toList();
    }
}
