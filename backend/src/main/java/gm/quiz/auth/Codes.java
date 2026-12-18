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
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

/** Six-digit emailed codes: one a minute, five an hour, five guesses each, 15 minutes to use. */
@Component
public class Codes {

    private final AuthCode.Repo codes;
    private final Mailer mailer;
    private final SecureRandom random = new SecureRandom();
    private final byte[] secret;

    Codes(AuthCode.Repo codes, Mailer mailer, QuizGmProperties props) {
        this.codes = codes;
        this.mailer = mailer;
        // Without a configured secret, codes stop working after a restart; set QUIZGM_CODE_SECRET in production.
        this.secret = QuizGmProperties.present(props.codeSecret())
                ? props.codeSecret().getBytes(StandardCharsets.UTF_8) : random.generateSeed(32);
    }

    /** `template` holds %s for the code. The row lock serialises concurrent sends for one user. */
    @Transactional
    public void send(long userId, String email, String purpose, String subject, String template) {
        codes.ensure(userId, purpose);
        AuthCode state = codes.lock(new AuthCode.Key(userId, purpose));
        var now = OffsetDateTime.now();
        if (state.sentAt != null && state.sentAt.isAfter(now.minusMinutes(1))) return;
        if (state.windowStarted == null || state.windowStarted.isBefore(now.minusHours(1))) {
            state.windowStarted = now;
            state.sendCount = 0;
        }
        if (state.sendCount >= 5) return;
        state.sendCount++;
        String code = "%06d".formatted(random.nextInt(1_000_000));
        boolean sent = mailer.send(email, subject, template.formatted(code));
        state.hash = sent ? hash(code) : null;
        state.expiresAt = now.plusMinutes(15);
        state.attempts = 0;
        if (sent) state.sentAt = now;
    }

    /** Spends one of five attempts atomically, then compares in constant time. */
    @Transactional
    public boolean check(long userId, String purpose, String code) {
        var key = new AuthCode.Key(userId, purpose);
        if (codes.spendAttempt(key) != 1) return false;
        return codes.findById(key)
                .filter(s -> s.hash != null && !OffsetDateTime.now().isAfter(s.expiresAt))
                .filter(s -> MessageDigest.isEqual(s.hash.getBytes(StandardCharsets.UTF_8), hash(code).getBytes(StandardCharsets.UTF_8)))
                .isPresent();
    }

    public void clear(long userId, String purpose) {
        codes.deleteById(new AuthCode.Key(userId, purpose));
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
