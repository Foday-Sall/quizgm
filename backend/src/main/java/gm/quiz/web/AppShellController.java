package gm.quiz.web;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import gm.quiz.auth.Player;
import gm.quiz.auth.User;
import gm.quiz.auth.Users;
import gm.quiz.config.QuizGmProperties;
import jakarta.servlet.http.HttpServletRequest;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.LinkedHashMap;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RestController;

/** The page for every app route: the built bundle from the frontend plus window.QUIZGM, as the plugin printed it. */
@RestController
public class AppShellController {

    private static final String PAGE = """
            <!DOCTYPE html>
            <html lang="en">
                <head>
                    <meta charset="utf-8" />
                    <meta name="viewport" content="width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no, viewport-fit=cover, interactive-widget=resizes-content" />
                    <title>Quiz Gm | AI-Powered Educational Platform</title>
                    <meta name="author" content="Quiz Gm" />
                    <meta name="description" content="Master your GABECE exams with Quiz Gm. Generate instant custom quizzes, access 10+ years of West African past papers, and follow personalized adaptive study paths." />
                    <meta property="og:title" content="Quiz Gm | AI-Powered Educational Platform" />
                    <meta property="og:type" content="website" />
                    <meta property="og:site_name" content="Quiz Gm" />
                    <link rel="shortcut icon" href="/favicon.ico" type="image/x-icon" />
                    <link rel="apple-touch-icon" sizes="180x180" href="/images/apple-touch-icon.png" />
                    <link rel="icon" type="image/png" sizes="32x32" href="/images/favicon-32x32.png" />
                    <link rel="icon" type="image/png" sizes="16x16" href="/images/favicon-16x16.png" />
                    <link rel="manifest" href="/images/site.webmanifest" />
                    <link rel="preconnect" href="https://fonts.googleapis.com" />
                    <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
                    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:ital,wght@0,300;0,400;0,500;0,600;0,700;0,800;1,500&family=Nunito:wght@500;700;800;900&display=swap" rel="stylesheet" />
                    <link rel="stylesheet" href="%s" />
                </head>
                <body class="antialiased">
                    <div id="root"></div>
                    <script>window.QUIZGM = %s;</script>
                    %s
                    <script type="module" src="%s"></script>
                </body>
            </html>
            """;

    private final QuizGmProperties props;
    private final Users users;
    private final ObjectMapper json;

    AppShellController(QuizGmProperties props, Users users, ObjectMapper json) {
        this.props = props;
        this.users = users;
        this.json = json;
    }

    @GetMapping({"/", "/app/**", "/about/**", "/privacy/**", "/login/**", "/signup/**", "/forgot-password/**",
        "/auth/callback/**", "/logout/**", "/learn/**"})
    public ResponseEntity<String> page(HttpServletRequest request, @AuthenticationPrincipal Player player)
            throws JsonProcessingException {
        var user = player == null ? null : users.byId(player.id()).map(User::profile).orElse(null);
        var boot = new LinkedHashMap<String, Object>();
        boot.put("restUrl", "/api");
        boot.put("nonce", ((CsrfToken) request.getAttribute(CsrfToken.class.getName())).getToken());
        boot.put("loggedIn", user != null);
        boot.put("user", user);
        boot.put("turnstileSiteKey", props.turnstileSiteKey());
        String bootJson = json.writeValueAsString(boot).replace("<", "\\u003c").replace(">", "\\u003e").replace("&", "\\u0026");
        // Entering at /app or /app/...: move to the path the router knows, without a reload.
        String appEntry = request.getRequestURI().matches("^/app(/.*)?$")
                ? "<script>history.replaceState(null, '', '/');</script>" : "";
        String html = PAGE.formatted(asset("index.css"), bootJson, appEntry, asset("index.js"));
        return ResponseEntity.ok().contentType(MediaType.TEXT_HTML).cacheControl(CacheControl.noStore()).body(html);
    }

    /** Busts browser caches whenever the frontend is rebuilt. */
    private String asset(String file) {
        try {
            return "/" + file + "?ver=" + Files.getLastModifiedTime(Path.of(props.frontendDir(), file)).toMillis();
        } catch (IOException e) {
            return "/" + file;
        }
    }
}
