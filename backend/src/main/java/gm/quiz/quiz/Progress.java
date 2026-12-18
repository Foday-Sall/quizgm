package gm.quiz.quiz;

import gm.quiz.config.QuizGmProperties;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import org.springframework.stereotype.Service;

/** Server-owned hearts, XP, streak and topic completion. The browser may only change the exam-system preference. */
@Service
public class Progress {

    static final int MAX_HEARTS = 5;
    static final long REFILL_SECONDS = 1800;
    private static final DateTimeFormatter ISO = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ssxxx");

    public record View(int hearts, Long heartsRefillFrom, int xp, int streak, String lastPlayed, String examSystem,
            Map<String, Object> completed) {}

    private final PlayerProgress.Repo progress;
    private final QuizGmProperties props;

    Progress(PlayerProgress.Repo progress, QuizGmProperties props) {
        this.progress = progress;
        this.props = props;
    }

    /** Refill is worked out from the stored start time, so reading needs no write. */
    public View read(long userId) {
        return progress.findById(userId).map(p -> view(refill(p)))
                .orElseGet(() -> new View(MAX_HEARTS, null, 0, 0, null, "gabece", Map.of()));
    }

    /** Creates and row-locks the player's progress; changes save when the surrounding transaction commits. */
    PlayerProgress lockCurrent(long userId) {
        progress.ensure(userId);
        return refill(progress.lock(userId));
    }

    void setExamSystem(PlayerProgress p, String examSystem) {
        p.examSystem = examSystem;
        p.updatedAt = OffsetDateTime.now();
    }

    /** Applies a server-graded attempt: one heart per quiz plus one per wrong answer, 10 XP per right answer. */
    void applyGrade(PlayerProgress p, int score, int wrong, int total, String topicId) {
        LocalDate today = today();
        p.streak = Math.min(65535, today.equals(p.lastPlayed) ? p.streak : today.minusDays(1).equals(p.lastPlayed) ? p.streak + 1 : 1);
        var completed = new LinkedHashMap<String, Object>(p.completed == null ? Map.of() : p.completed);
        if (!topicId.isEmpty()) {
            int percent = (int) Math.round(score * 100.0 / Math.max(1, total));
            int best = completed.get(topicId) instanceof Number n ? n.intValue() : 0;
            completed.put(topicId, Math.max(best, percent));
        }
        p.completed = completed;
        p.hearts = Math.max(0, p.hearts - 1 - wrong);
        p.heartsRefillFrom = p.hearts >= MAX_HEARTS ? null
                : Objects.requireNonNullElseGet(p.heartsRefillFrom, () -> OffsetDateTime.now(ZoneOffset.UTC));
        p.xp = (int) Math.min(Integer.MAX_VALUE, (long) p.xp + score * 10L);
        p.lastPlayed = today;
        p.updatedAt = OffsetDateTime.now();
    }

    LocalDate today() {
        return LocalDate.now(props.zone());
    }

    static String iso(OffsetDateTime time) {
        return time.withOffsetSameInstant(ZoneOffset.UTC).format(ISO);
    }

    /** One heart back every 30 minutes since the refill started. */
    private PlayerProgress refill(PlayerProgress p) {
        int hearts = Math.min(MAX_HEARTS, Math.max(0, p.hearts));
        OffsetDateTime next = null;
        if (hearts < MAX_HEARTS) {
            Instant started = p.heartsRefillFrom == null ? Instant.now() : p.heartsRefillFrom.toInstant();
            long gained = Math.max(0, (Instant.now().getEpochSecond() - started.getEpochSecond()) / REFILL_SECONDS);
            hearts = (int) Math.min(MAX_HEARTS, hearts + gained);
            if (hearts < MAX_HEARTS) next = OffsetDateTime.ofInstant(started.plusSeconds(gained * REFILL_SECONDS), ZoneOffset.UTC);
        }
        boolean sameRefill = p.heartsRefillFrom == null ? next == null : next != null && next.isEqual(p.heartsRefillFrom);
        if (hearts != p.hearts) p.hearts = hearts;
        if (!sameRefill) p.heartsRefillFrom = next;
        return p;
    }

    private View view(PlayerProgress p) {
        return new View(p.hearts, p.heartsRefillFrom == null ? null : p.heartsRefillFrom.toInstant().toEpochMilli(), p.xp, p.streak,
                p.lastPlayed == null ? null : p.lastPlayed.toString(),
                p.examSystem == null || p.examSystem.isEmpty() ? "gabece" : p.examSystem, p.completed == null ? Map.of() : p.completed);
    }
}
