package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Map;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.util.LinkedMultiValueMap;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Cloudflare Turnstile on sign-in, sign-up and password reset; off until both keys are set. */
@Component
public class Turnstile {

    private static final String VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";

    private final QuizGmProperties props;
    private final RestClient http;
    private final Limits limits;

    Turnstile(QuizGmProperties props, RestClient http, Limits limits) {
        this.props = props;
        this.http = http;
        this.limits = limits;
    }

    public void check(HttpServletRequest request) {
        if (!props.turnstileReady()) return;
        String token = request.getHeader("x-turnstile-token");
        if (token == null || token.isEmpty() || token.length() > 2048) throw refusal();
        // Caps calls to Cloudflare so a flood cannot hold threads on slow outbound requests.
        if (!limits.perVisitor(request, "turnstile", "check", 30, Duration.ofMinutes(1))) {
            throw ApiException.throttled("Too many attempts. Please wait before trying again.");
        }
        var form = new LinkedMultiValueMap<String, String>();
        form.add("secret", props.turnstileSecret());
        form.add("response", token);
        form.add("remoteip", request.getRemoteAddr());
        Map<?, ?> verdict;
        try {
            verdict = http.post().uri(VERIFY_URL).contentType(MediaType.APPLICATION_FORM_URLENCODED).body(form).retrieve().body(Map.class);
        } catch (RestClientException e) {
            throw new ApiException(503, "quizgm_captcha_unavailable", "Could not run the security check. Please try again.");
        }
        if (verdict == null || !Boolean.TRUE.equals(verdict.get("success"))) throw refusal();
    }

    private static ApiException refusal() {
        return ApiException.bad("quizgm_captcha", "Please complete the security check and try again.");
    }
}
