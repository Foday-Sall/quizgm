package gm.quiz.auth;

import gm.quiz.auth.Forms.AuthForm;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.time.Duration;
import java.util.Map;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

/** Sign-in, sign-out, the nonce and the current user. */
@RestController
@RequestMapping("/api")
public class AuthController {

    private final Users users;
    private final Sessions sessions;
    private final Turnstile turnstile;
    private final Limits limits;
    private final PasswordEncoder encoder;
    /** Checked when the email is unknown, so a reply takes as long either way. */
    private final String decoyHash;

    AuthController(Users users, Sessions sessions, Turnstile turnstile, Limits limits, PasswordEncoder encoder) {
        this.users = users;
        this.sessions = sessions;
        this.turnstile = turnstile;
        this.limits = limits;
        this.encoder = encoder;
        this.decoyHash = encoder.encode(UUID.randomUUID().toString());
    }

    @PostMapping("/login")
    public Map<String, Object> login(@RequestBody AuthForm form, HttpServletRequest request, HttpServletResponse response) {
        turnstile.check(request);
        String email = Forms.email(form.email());
        if (email == null || form.password() == null) {
            throw ApiException.bad("quizgm_invalid_input", "Enter your email address and password.");
        }
        var user = users.byEmail(email);
        if (!limits.perVisitor(request, "login", email, 8, Duration.ofMinutes(1)) || user.map(Users.User::isLocked).orElse(false)) {
            throw ApiException.throttled("Too many attempts. Please wait before trying again.");
        }
        boolean matches = encoder.matches(form.password(), user.map(Users.User::passwordHash).orElse(decoyHash));
        // Unverified sign-ups get the same answer as a wrong password.
        if (user.isEmpty() || !matches || !user.get().emailVerified()) {
            user.ifPresent(u -> users.recordFailure(u.id()));
            throw ApiException.bad("quizgm_invalid_credentials", "That email and password combination is not right. Please try again.");
        }
        users.clearFailures(user.get().id());
        return sessions.signIn(user.get(), request, response);
    }

    @PostMapping("/logout")
    public Map<String, Object> logout(HttpServletRequest request, HttpServletResponse response) {
        return sessions.signOut(request, response);
    }

    @GetMapping("/nonce")
    public Map<String, Object> nonce(HttpServletRequest request) {
        return Map.of("nonce", ((CsrfToken) request.getAttribute(CsrfToken.class.getName())).getToken());
    }

    @GetMapping("/me")
    public Map<String, Object> me(@AuthenticationPrincipal Player player) {
        var user = users.byId(player.id()).orElseThrow(() -> new ApiException(401, "rest_not_logged_in", "You are not currently logged in."));
        return Map.of("user", user.profile());
    }
}
