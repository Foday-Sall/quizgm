package gm.quiz.quiz;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.core.type.TypeReference;
import com.fasterxml.jackson.databind.ObjectMapper;
import gm.quiz.config.QuizGmProperties;
import java.time.Instant;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.LinkedHashMap;
import java.util.Map;
import java.util.Objects;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Server-owned hearts, XP, streak and topic completion. The browser may only change the exam-system preference. */
@Service
public class Progress {

    static final int MAX_HEARTS = 5;
    static final long REFILL_SECONDS = 1800;
    private static final DateTimeFormatter ISO = DateTimeFormatter.ofPattern("uuuu-MM-dd'T'HH:mm:ssxxx");
    private static final String COLUMNS =
            "user_id, hearts, hearts_refill_from, xp, streak, last_played, exam_system, completed::text AS completed";

    record Row(long userId, int hearts, OffsetDateTime heartsRefillFrom, int xp, int streak, LocalDate lastPlayed,
            String examSystem, String completed) {}

    public record View(int hearts, Long heartsRefillFrom, int xp, int streak, String lastPlayed, String examSystem,
            Map<String, Object> completed) {}

    private final JdbcClient db;
    private final ObjectMapper json;
    private final QuizGmProperties props;

    Progress(JdbcClient db, ObjectMapper json, QuizGmProperties props) {
        this.db = db;
        this.json = json;
        this.props = props;
    }

    public View read(long userId) {
        return db.sql("SELECT " + COLUMNS + " FROM progress WHERE user_id = ?").param(userId).query(Row.class).optional()
                .map(row -> view(refill(row)))
                .orElseGet(() -> new View(MAX_HEARTS, null, 0, 0, null, "gabece", Map.of()));
    }

    /** Creates and row-locks the player's progress; call inside a transaction. */
    Row lockCurrent(long userId) {
        db.sql("INSERT INTO progress (user_id) VALUES (?) ON CONFLICT DO NOTHING").param(userId).update();
        return refill(db.sql("SELECT " + COLUMNS + " FROM progress WHERE user_id = ? FOR UPDATE").param(userId).query(Row.class).single());
    }

    void setExamSystem(long userId, String examSystem) {
        db.sql("UPDATE progress SET exam_system = ?, updated_at = now() WHERE user_id = ?").params(examSystem, userId).update();
    }

    /** Applies a server-graded attempt: one heart per quiz plus one per wrong answer, 10 XP per right answer. */
    void applyGrade(Row progress, int score, int wrong, int total, String topicId) {
        LocalDate today = today();
        int streak = today.equals(progress.lastPlayed()) ? progress.streak()
                : today.minusDays(1).equals(progress.lastPlayed()) ? progress.streak() + 1 : 1;
        var completed = new LinkedHashMap<>(parse(progress.completed()));
        if (!topicId.isEmpty()) {
            int percent = (int) Math.round(score * 100.0 / Math.max(1, total));
            int best = completed.get(topicId) instanceof Number n ? n.intValue() : 0;
            completed.put(topicId, Math.max(best, percent));
        }
        int hearts = Math.max(0, progress.hearts() - 1 - wrong);
        OffsetDateTime refill = hearts >= MAX_HEARTS ? null
                : Objects.requireNonNullElseGet(progress.heartsRefillFrom(), () -> OffsetDateTime.now(ZoneOffset.UTC));
        db.sql("UPDATE progress SET hearts = ?, hearts_refill_from = ?, xp = LEAST(2147483647, xp::bigint + ?), streak = ?, "
                        + "last_played = ?, completed = ?::jsonb, updated_at = now() WHERE user_id = ?")
                .params(hearts, refill, score * 10, Math.min(65535, streak), today, write(completed), progress.userId())
                .update();
    }

    LocalDate today() {
        return LocalDate.now(props.zone());
    }

    static String iso(OffsetDateTime time) {
        return time.withOffsetSameInstant(ZoneOffset.UTC).format(ISO);
    }

    /** One heart back every 30 minutes; saved only if something changed (and only if nobody else changed it first). */
    private Row refill(Row row) {
        int hearts = Math.min(MAX_HEARTS, Math.max(0, row.hearts()));
        OffsetDateTime next = null;
        if (hearts < MAX_HEARTS) {
            Instant started = row.heartsRefillFrom() == null ? Instant.now() : row.heartsRefillFrom().toInstant();
            long gained = Math.max(0, (Instant.now().getEpochSecond() - started.getEpochSecond()) / REFILL_SECONDS);
            hearts = (int) Math.min(MAX_HEARTS, hearts + gained);
            if (hearts < MAX_HEARTS) next = OffsetDateTime.ofInstant(started.plusSeconds(gained * REFILL_SECONDS), ZoneOffset.UTC);
        }
        boolean sameRefill = row.heartsRefillFrom() == null ? next == null : next != null && next.isEqual(row.heartsRefillFrom());
        if (hearts != row.hearts() || !sameRefill) {
            db.sql("UPDATE progress SET hearts = ?, hearts_refill_from = ? WHERE user_id = ? AND hearts = ?")
                    .params(hearts, next, row.userId(), row.hearts()).update();
        }
        return new Row(row.userId(), hearts, next, row.xp(), row.streak(), row.lastPlayed(), row.examSystem(), row.completed());
    }

    private View view(Row row) {
        return new View(row.hearts(), row.heartsRefillFrom() == null ? null : row.heartsRefillFrom().toInstant().toEpochMilli(),
                row.xp(), row.streak(), row.lastPlayed() == null ? null : row.lastPlayed().toString(),
                row.examSystem() == null || row.examSystem().isEmpty() ? "gabece" : row.examSystem(), parse(row.completed()));
    }

    private Map<String, Object> parse(String text) {
        try {
            return text == null || text.isBlank() ? Map.of() : json.readValue(text, new TypeReference<Map<String, Object>>() {});
        } catch (JsonProcessingException e) {
            return Map.of();
        }
    }

    private String write(Map<String, Object> value) {
        try {
            return json.writeValueAsString(value);
        } catch (JsonProcessingException e) {
            throw new IllegalStateException(e);
        }
    }
}
