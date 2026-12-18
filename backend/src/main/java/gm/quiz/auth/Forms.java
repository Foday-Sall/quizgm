package gm.quiz.auth;

import gm.quiz.web.ApiException;
import java.util.Locale;
import java.util.regex.Pattern;

/** Input clean-up shared by the account endpoints. */
public final class Forms {

    private static final Pattern EMAIL = Pattern.compile("^[^@\\s]+@[^@\\s]+\\.[^@\\s]+$");

    private Forms() {}

    /** One form shape for every account endpoint; each reads the fields it needs. */
    public record AuthForm(String name, String email, String password, String code) {}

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

    public static void checkPassword(String password) {
        int length = password == null ? 0 : password.length();
        if (length < 10 || length > 200) {
            throw ApiException.bad("quizgm_weak_password", "Choose a password between 10 and 200 characters.");
        }
    }

    public static ApiException badCode() {
        return ApiException.bad("quizgm_bad_code", "That code is invalid or expired. Request a new code and try again.");
    }
}
