package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import java.nio.charset.StandardCharsets;
import java.security.GeneralSecurityException;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.OffsetDateTime;
import java.util.HexFormat;
import javax.crypto.Mac;
import javax.crypto.spec.SecretKeySpec;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Six-digit emailed codes: one a minute, five an hour, five guesses each, 15 minutes to use. */
@Component
public class Codes {

    private record SendState(OffsetDateTime sentAt, OffsetDateTime windowStarted, int sendCount) {}

    private record CheckState(String hash, OffsetDateTime expiresAt) {}

    private final JdbcClient db;
    private final Mailer mailer;
    private final SecureRandom random = new SecureRandom();
    private final byte[] secret;

    Codes(JdbcClient db, Mailer mailer, QuizGmProperties props) {
        this.db = db;
        this.mailer = mailer;
        // Without a configured secret, codes stop working after a restart; set QUIZGM_CODE_SECRET in production.
        this.secret = QuizGmProperties.present(props.codeSecret())
                ? props.codeSecret().getBytes(StandardCharsets.UTF_8) : random.generateSeed(32);
    }

    /** `template` holds %s for the code. The row lock serialises concurrent sends for one user. */
    @Transactional
    public void send(long userId, String email, String purpose, String subject, String template) {
        db.sql("INSERT INTO auth_codes (user_id, purpose) VALUES (?, ?) ON CONFLICT DO NOTHING").params(userId, purpose).update();
        var state = db.sql("SELECT sent_at, window_started, send_count FROM auth_codes WHERE user_id = ? AND purpose = ? FOR UPDATE")
                .params(userId, purpose).query(SendState.class).single();
        var now = OffsetDateTime.now();
        if (state.sentAt() != null && state.sentAt().isAfter(now.minusMinutes(1))) return;
        var window = state.windowStarted();
        int count = state.sendCount();
        if (window == null || window.isBefore(now.minusHours(1))) {
            window = now;
            count = 0;
        }
        if (count >= 5) return;
        String code = "%06d".formatted(random.nextInt(1_000_000));
        boolean sent = mailer.send(email, subject, template.formatted(code));
        db.sql("UPDATE auth_codes SET hash = ?, expires_at = ?, attempts = 0, sent_at = ?, window_started = ?, send_count = ? WHERE user_id = ? AND purpose = ?")
                .params(sent ? hash(code) : null, now.plusMinutes(15), sent ? now : state.sentAt(), window, count + 1, userId, purpose)
                .update();
    }

    /** Spends one of five attempts atomically, then compares in constant time. */
    public boolean check(long userId, String purpose, String code) {
        return db.sql("UPDATE auth_codes SET attempts = attempts + 1 WHERE user_id = ? AND purpose = ? AND attempts < 5 RETURNING hash, expires_at")
                .params(userId, purpose).query(CheckState.class).optional()
                .filter(s -> s.hash() != null && !OffsetDateTime.now().isAfter(s.expiresAt()))
                .filter(s -> MessageDigest.isEqual(s.hash().getBytes(StandardCharsets.UTF_8), hash(code).getBytes(StandardCharsets.UTF_8)))
                .isPresent();
    }

    public void clear(long userId, String purpose) {
        db.sql("DELETE FROM auth_codes WHERE user_id = ? AND purpose = ?").params(userId, purpose).update();
    }

    private String hash(String code) {
        try {
            Mac mac = Mac.getInstance("HmacSHA256");
            mac.init(new SecretKeySpec(secret, "HmacSHA256"));
            return HexFormat.of().formatHex(mac.doFinal(code.getBytes(StandardCharsets.UTF_8)));
        } catch (GeneralSecurityException e) {
            throw new IllegalStateException(e);
        }
    }
}
