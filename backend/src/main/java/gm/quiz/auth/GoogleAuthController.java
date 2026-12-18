package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import gm.quiz.web.Limits;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.servlet.http.HttpSession;
import java.net.URI;
import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.SecureRandom;
import java.time.Duration;
import java.util.HexFormat;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;
import org.springframework.web.util.UriComponentsBuilder;

/** Google sign-in; the client secret and token exchange stay on the server. */
@RestController
@RequestMapping("/api/google")
public class GoogleAuthController {

    private static final String STATE = "quizgm_google_state";
    private static final long STATE_MILLIS = Duration.ofMinutes(10).toMillis();

    private final QuizGmProperties props;
    private final RestClient http;
    private final Users users;
    private final Codes codes;
    private final Sessions sessions;
    private final Limits limits;
    private final PasswordEncoder encoder;
    private final SecureRandom random = new SecureRandom();

    GoogleAuthController(QuizGmProperties props, RestClient http, Users users, Codes codes, Sessions sessions, Limits limits,
            PasswordEncoder encoder) {
        this.props = props;
        this.http = http;
        this.users = users;
        this.codes = codes;
        this.sessions = sessions;
        this.limits = limits;
        this.encoder = encoder;
    }

    @GetMapping("/start")
    public ResponseEntity<Void> start(HttpServletRequest request) {
        if (!props.googleReady()) return finish(request, "google", "not-configured");
        if (!limits.perVisitor(request, "google-start", "start", 20, Duration.ofMinutes(1))) return finish(request, "google", "failed");
        String state = randomHex();
        // The state lives in this browser's session, which binds the callback to the browser that started it.
        request.getSession(true).setAttribute(STATE, state + "|" + (System.currentTimeMillis() + STATE_MILLIS));
        URI google = UriComponentsBuilder.fromUriString("https://accounts.google.com/o/oauth2/v2/auth")
                .queryParam("client_id", props.googleClientId())
                .queryParam("redirect_uri", callbackUrl(request))
                .queryParam("response_type", "code")
                .queryParam("scope", "openid email profile")
                .queryParam("state", state)
                .queryParam("prompt", "select_account")
                .encode().build().toUri();
        return ResponseEntity.status(302).location(google).build();
    }

    @GetMapping("/callback")
    public ResponseEntity<Void> callback(@RequestParam(required = false) String state, @RequestParam(required = false) String code,
            HttpServletRequest request, HttpServletResponse response) {
        HttpSession session = request.getSession(false);
        String saved = session == null ? null : (String) session.getAttribute(STATE);
        if (session != null) session.removeAttribute(STATE);
        if (state == null || code == null || saved == null || !validState(saved, state)) return finish(request, "google", "invalid");
        try {
            var form = new LinkedMultiValueMap<String, String>();
            form.add("code", code);
            form.add("client_id", props.googleClientId());
            form.add("client_secret", props.googleClientSecret());
            form.add("redirect_uri", callbackUrl(request));
            form.add("grant_type", "authorization_code");
            Map<?, ?> token = http.post().uri("https://oauth2.googleapis.com/token")
                    .contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(Map.class);
            Object access = token == null ? null : token.get("access_token");
            if (!(access instanceof String bearer) || bearer.isEmpty()) return finish(request, "google", "failed");
            Map<?, ?> info = http.get().uri("https://www.googleapis.com/oauth2/v2/userinfo")
                    .header("Authorization", "Bearer " + bearer).retrieve().body(Map.class);
            if (info == null || !Boolean.TRUE.equals(info.get("verified_email"))) return finish(request, "google", "failed");
            String email = Forms.email(info.get("email") == null ? null : String.valueOf(info.get("email")));
            String sub = info.get("id") == null ? "" : String.valueOf(info.get("id"));
            String name = info.get("name") == null ? "" : Forms.text(String.valueOf(info.get("name")), 80);
            var user = email == null || sub.isEmpty() ? null : link(email, sub, name);
            if (user == null) return finish(request, "google", "failed");
            sessions.signIn(user, request, response);
            return finish(request, "status", "success");
        } catch (RestClientException e) {
            return finish(request, "google", "failed");
        }
    }

    /** Finds or creates the account. A never-verified password account is reset, so a squatter's password stops working. */
    private Users.User link(String email, String sub, String name) {
        var existing = users.byEmail(email);
        long id;
        if (existing.isPresent()) {
            var user = existing.get();
            if (user.isAdmin() || (user.googleSub() != null && !user.googleSub().equals(sub))) return null;
            id = user.id();
            if (!user.emailVerified()) {
                users.setPassword(id, encoder.encode(randomHex()));
                sessions.endAll(id);
            }
        } else {
            id = users.create(email, encoder.encode(randomHex()), name.isEmpty() ? email : name, "FREE", true, "google");
        }
        users.linkGoogle(id, sub);
        codes.clear(id, "otp");
        return users.byId(id).orElse(null);
    }

    private static boolean validState(String saved, String given) {
        int bar = saved.indexOf('|');
        if (bar < 0 || Long.parseLong(saved.substring(bar + 1)) < System.currentTimeMillis()) return false;
        return MessageDigest.isEqual(saved.substring(0, bar).getBytes(StandardCharsets.UTF_8), given.getBytes(StandardCharsets.UTF_8));
    }

    private String callbackUrl(HttpServletRequest request) {
        return props.publicUrl(request) + "/api/google/callback";
    }

    private ResponseEntity<Void> finish(HttpServletRequest request, String key, String value) {
        URI back = UriComponentsBuilder.fromUriString(props.publicUrl(request) + "/auth/callback").queryParam(key, value).build().toUri();
        return ResponseEntity.status(302).location(back).build();
    }

    private String randomHex() {
        byte[] bytes = new byte[32];
        random.nextBytes(bytes);
        return HexFormat.of().formatHex(bytes);
    }
}
