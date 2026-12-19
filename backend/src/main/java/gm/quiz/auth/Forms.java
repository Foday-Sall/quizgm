package gm.quiz.auth;

import gm.quiz.web.ApiException;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;
import java.util.Locale;
import java.util.regex.Pattern;

/** Input clean-up shared by the account endpoints. */
public final class Forms {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private Forms() {}

    public static final String INVALID = "Some of the details sent were not valid.";
    private static final String SIGN_IN = "Enter your email address and password.";
    private static final String SIGN_UP = "Enter your full name and a valid email address.";
    private static final String PASSWORD = "Choose a password between 10 and 200 characters.";

    /** Code and resend forms: they answer the same way whatever is sent, so nothing is required here. */
    public record AuthForm(String email, String code) {}

    public record LoginForm(@NotBlank(message = SIGN_IN) String email, @NotNull(message = SIGN_IN) String password) {}

    public record RegisterForm(@NotBlank(message = SIGN_UP) String name, @NotBlank(message = SIGN_UP) String email,
            @NotNull(message = PASSWORD) @Size(min = 10, max = 200, message = PASSWORD) String password) {}

    public record ResetForm(String email, String code,
            @NotNull(message = PASSWORD) @Size(min = 10, max = 200, message = PASSWORD) String password) {}

    /** A lower-cased, valid email address, or null. */
    public static String email(String raw) {
        if (raw == null) return null;
        String email = raw.trim().toLowerCase(Locale.ROOT);
        return email.length() <= 254 && EMAIL.matcher(email).matches() ? email : null;
    }

    /** Plain text, single-spaced, at most `max` characters. */
    public static String text(String raw, int max) {
        if (raw == null) return "";
        String clean = raw.replaceAll("<[^>]*>", "").replaceAll("\\p{Cntrl}", " ").trim().replaceAll("\\s+", " ");
        return clean.codePointCount(0, clean.length()) <= max ? clean : clean.substring(0, clean.offsetByCodePoints(0, max));
    }

    public static String digits(String raw) {
        return raw == null ? "" : raw.replaceAll("\\D", "");
    }

    public static ApiException badCode() {
        return ApiException.bad("quizgm_bad_code", "That code is invalid or expired. Request a new code and try again.");
    }
}
