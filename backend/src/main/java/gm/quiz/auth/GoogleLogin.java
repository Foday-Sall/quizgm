package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import gm.quiz.web.Limits;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.time.Duration;
import java.util.UUID;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.Authentication;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.security.web.authentication.AuthenticationSuccessHandler;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.util.UriComponentsBuilder;

/**
 * Google sign-in. Spring Security's OAuth2 client runs the redirect, state check and token exchange;
 * this links the Google account to a Quiz Gm user and starts the app's own session.
 */
@RestController
@RequiredArgsConstructor
public class GoogleLogin implements AuthenticationSuccessHandler {

    private final QuizGmProperties props;
    private final Users users;
    private final Codes codes;
    private final Sessions sessions;
    private final Limits limits;
    private final PasswordEncoder encoder;

    /** The address the frontend opens; it keeps working, and says so, when Google is not set up. */
    @GetMapping("/api/google/start")
    public ResponseEntity<Void> start(HttpServletRequest request) {
        if (!props.googleReady()) return ResponseEntity.status(302).location(back(request, "google", "not-configured")).build();
        if (!limits.perVisitor(request, "google-start", "start", 20, Duration.ofMinutes(1))) {
            return ResponseEntity.status(302).location(back(request, "google", "failed")).build();
        }
        return ResponseEntity.status(302).header("Location", "/api/oauth2/authorization/google").build();
    }

    @Override
    public void onAuthenticationSuccess(HttpServletRequest request, HttpServletResponse response, Authentication auth) throws IOException {
        var user = auth.getPrincipal() instanceof OidcUser google && Boolean.TRUE.equals(google.getEmailVerified())
                ? link(Forms.email(google.getEmail()), google.getSubject(), Forms.text(google.getFullName(), 80)) : null;
        if (user == null) {
            failed(request, response);
            return;
        }
        sessions.signIn(user, request, response);
        response.sendRedirect(back(request, "status", "success").toString());
    }

    public void failed(HttpServletRequest request, HttpServletResponse response) throws IOException {
        request.getSession().invalidate();
        response.sendRedirect(back(request, "google", "failed").toString());
    }

    /** Finds or creates the account. A never-verified password account is reset, so a squatter's password stops working. */
    private User link(String email, String sub, String name) {
        if (email == null || sub == null) return null;
        var existing = users.byEmail(email).orElse(null);
        long id;
        if (existing != null) {
            if (existing.isAdmin() || (existing.googleSub() != null && !existing.googleSub().equals(sub))) return null;
            id = existing.id();
            if (!existing.emailVerified()) {
                users.setPassword(id, encoder.encode(UUID.randomUUID().toString()));
                sessions.endAll(id);
            }
        } else {
            id = users.create(email, encoder.encode(UUID.randomUUID().toString()), name.isEmpty() ? email : name, "FREE", true, "google");
        }
        users.linkGoogle(id, sub);
        codes.clear(id, "otp");
        return users.byId(id).orElse(null);
    }

    private java.net.URI back(HttpServletRequest request, String key, String value) {
        return UriComponentsBuilder.fromUriString(props.publicUrl(request) + "/auth/callback").queryParam(key, value).build().toUri();
    }
}
