package gm.quiz.auth;

import gm.quiz.auth.Forms.AuthForm;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.Map;
import java.util.Optional;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sign-up with an emailed code, and password reset. Replies never reveal whether an email has an account. */
@RestController
@RequestMapping("/api")
public class AccountController {

    private static final Map<String, Object> NEUTRAL =
            Map.of("message", "If this address can be registered, we will send account instructions by email.");
    private static final String OTP_MAIL =
            "Your Quiz Gm verification code is %s. It expires in 15 minutes.\n\nIf you did not request this, you can ignore this email.\n";
    private static final String RESET_MAIL =
            "Your Quiz Gm password reset code is %s. It expires in 15 minutes.\n\nIf you did not ask for this, you can ignore this email.\n";
    private static final Duration MINUTE = Duration.ofMinutes(1), QUARTER = Duration.ofMinutes(15), HOUR = Duration.ofHours(1);

    private final Users users;
    private final Codes codes;
    private final Sessions sessions;
    private final Turnstile turnstile;
    private final Limits limits;
    private final PasswordEncoder encoder;

    AccountController(Users users, Codes codes, Sessions sessions, Turnstile turnstile, Limits limits, PasswordEncoder encoder) {
        this.users = users;
        this.codes = codes;
        this.sessions = sessions;
        this.turnstile = turnstile;
        this.limits = limits;
        this.encoder = encoder;
    }

    @PostMapping("/register")
    public Map<String, Object> register(@RequestBody AuthForm form, HttpServletRequest request) {
        turnstile.check(request);
        String name = Forms.text(form.name(), 80);
        String email = Forms.email(form.email());
        if (name.isEmpty() || email == null) throw ApiException.bad("quizgm_invalid_input", "Enter your full name and a valid email address.");
        if (!limits.perVisitor(request, "register", email, 3, MINUTE) || !limits.perVisitor(request, "register-ip", "signup", 30, HOUR)) {
            throw ApiException.throttled("Please wait before trying again.");
        }
        Forms.checkPassword(form.password());
        var existing = users.byEmail(email);
        if (existing.isPresent()) {
            if (!existing.get().emailVerified()) sendOtp(existing.get().id(), email);
            return NEUTRAL;
        }
        try {
            sendOtp(users.create(email, encoder.encode(form.password()), name, "FREE", false, "email"), email);
        } catch (DataIntegrityViolationException e) {
            // Two sign-ups raced for the same email; the first one wins.
        }
        return NEUTRAL;
    }

    @PostMapping("/verify-email")
    public Map<String, Object> verify(@RequestBody AuthForm form, HttpServletRequest request, HttpServletResponse response) {
        String email = Forms.email(form.email());
        String code = Forms.digits(form.code());
        if (email != null && !limits.perVisitor(request, "otp-verify", email, 12, QUARTER)) {
            throw ApiException.throttled("Too many code attempts. Wait a while and try again.");
        }
        var user = find(email);
        if (user.isEmpty() || code.length() != 6 || user.get().emailVerified() || !codes.check(user.get().id(), "otp", code)) {
            throw Forms.badCode();
        }
        long id = user.get().id();
        users.markVerified(id);
        codes.clear(id, "otp");
        return sessions.signIn(users.byId(id).orElseThrow(), request, response);
    }

    @PostMapping("/resend-verification")
    public Map<String, Object> resend(@RequestBody AuthForm form, HttpServletRequest request) {
        String email = Forms.email(form.email());
        var user = find(email);
        if (user.isPresent() && !user.get().emailVerified() && limits.perVisitor(request, "otp-resend", email, 5, HOUR)) {
            sendOtp(user.get().id(), email);
        }
        return Map.of("message", "If this address needs verification, a new code has been sent.");
    }

    @PostMapping("/forgot-password")
    public Map<String, Object> forgot(@RequestBody AuthForm form, HttpServletRequest request) {
        turnstile.check(request);
        String email = Forms.email(form.email());
        var user = find(email);
        if (user.isPresent() && !user.get().isAdmin() && limits.perVisitor(request, "reset", email, 5, HOUR)) {
            codes.send(user.get().id(), email, "reset", "Your Quiz Gm password reset code", RESET_MAIL);
        }
        return Map.of("message", "If that email has an account, we have sent it a reset code.");
    }

    @PostMapping("/reset-password")
    public Map<String, Object> reset(@RequestBody AuthForm form, HttpServletRequest request) {
        String email = Forms.email(form.email());
        if (!limits.perVisitor(request, "reset-verify", email, 12, QUARTER)) {
            throw ApiException.throttled("Too many code attempts. Wait a while and try again.");
        }
        Forms.checkPassword(form.password());
        String code = Forms.digits(form.code());
        var user = find(email);
        if (user.isEmpty() || user.get().isAdmin() || code.length() != 6 || !codes.check(user.get().id(), "reset", code)) {
            throw Forms.badCode();
        }
        long id = user.get().id();
        users.setPassword(id, encoder.encode(form.password()));
        sessions.endAll(id);
        codes.clear(id, "reset");
        users.clearFailures(id);
        if (!user.get().emailVerified()) {
            users.markVerified(id);
            codes.clear(id, "otp");
        }
        return Map.of("message", "Your password has been changed. You can sign in now.");
    }

    private Optional<User> find(String email) {
        return email == null ? Optional.empty() : users.byEmail(email);
    }

    private void sendOtp(long userId, String email) {
        codes.send(userId, email, "otp", "Your Quiz Gm verification code", OTP_MAIL);
    }
}
