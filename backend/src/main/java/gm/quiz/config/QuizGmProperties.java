package gm.quiz.config;

import jakarta.servlet.http.HttpServletRequest;
import java.time.ZoneId;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.web.servlet.support.ServletUriComponentsBuilder;

/** Settings that the WordPress admin screen used to hold; set them in application.yml or as QUIZGM_* env vars. */
@ConfigurationProperties("quizgm")
public record QuizGmProperties(
        String appUrl,
        String frontendDir,
        String avatarDir,
        String timezone,
        String codeSecret,
        String googleClientId,
        String googleClientSecret,
        String turnstileSiteKey,
        String turnstileSecret,
        String resendApiKey,
        String resendFrom,
        String mailFromName,
        boolean logEmailCodes,
        String adminEmail,
        String adminPassword) {

    public static boolean present(String value) {
        return value != null && !value.isBlank();
    }

    public boolean googleReady() {
        return present(googleClientId) && present(googleClientSecret);
    }

    public boolean turnstileReady() {
        return present(turnstileSiteKey) && present(turnstileSecret);
    }

    public boolean resendReady() {
        return present(resendApiKey) && present(resendFrom);
    }

    public ZoneId zone() {
        return ZoneId.of(present(timezone) ? timezone : "UTC");
    }

    /** The public app origin, e.g. https://quiz.gm; falls back to the address this request came in on. */
    public String publicUrl(HttpServletRequest request) {
        if (present(appUrl)) return appUrl.replaceAll("/+$", "");
        return ServletUriComponentsBuilder.fromContextPath(request).build().toUriString();
    }
}
