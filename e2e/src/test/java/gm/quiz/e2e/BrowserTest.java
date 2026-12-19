package gm.quiz.e2e;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.Tracing;
import java.io.IOException;
import java.lang.reflect.Method;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.StandardOpenOption;
import java.util.ArrayList;
import java.util.List;
import java.util.regex.Matcher;
import java.util.regex.Pattern;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.TestInfo;

/**
 * One phone-sized browser per test, recording a video and a trace. A test fails on any uncaught page error
 * or any 5xx response, even if its own checks pass; console errors are written to target/browser-console.log.
 */
abstract class BrowserTest {

    static final String APP = env("APP_URL", "http://localhost:4173");
    static final String API = env("API_URL", "http://localhost:8080");
    static final String ADMIN_EMAIL = env("QUIZGM_ADMIN_EMAIL", "admin@e2e.test");
    static final String ADMIN_PASSWORD = env("QUIZGM_ADMIN_PASSWORD", "");
    static final Path OUT = Path.of("target");

    static Playwright playwright;
    static Browser browser;
    BrowserContext context;
    Page page;
    private final List<String> problems = new ArrayList<>();

    @BeforeAll
    static void launch() {
        playwright = Playwright.create();
        browser = playwright.chromium().launch();
    }

    @AfterAll
    static void shutDown() {
        playwright.close();
    }

    @BeforeEach
    void openBrowser(TestInfo info) {
        context = browser.newContext(new Browser.NewContextOptions().setViewportSize(390, 844).setRecordVideoDir(OUT.resolve("videos")));
        context.setDefaultTimeout(15_000);
        context.tracing().start(new Tracing.StartOptions().setScreenshots(true).setSnapshots(true));
        page = context.newPage();
        page.onPageError(error -> problems.add("page error: " + error));
        page.onResponse(response -> {
            if (response.status() >= 500) problems.add(response.status() + " from " + response.url());
        });
        page.onConsoleMessage(message -> {
            if ("error".equals(message.type())) note(info.getDisplayName() + ": " + message.text());
        });
    }

    @AfterEach
    void closeBrowser(TestInfo info) {
        String name = info.getTestMethod().map(Method::getName).orElse("test");
        context.tracing().stop(new Tracing.StopOptions().setPath(OUT.resolve("traces/" + name + ".zip")));
        context.close();
        assertTrue(problems.isEmpty(), "Problems seen in the browser: " + problems);
    }

    void open(String path) {
        page.navigate(APP + path);
    }

    void shot(String name) {
        page.screenshot(new Page.ScreenshotOptions().setPath(OUT.resolve("screenshots/" + name + ".png")).setFullPage(true));
    }

    void signIn(String email, String password) {
        open("/login");
        page.fill("#email", email);
        page.fill("#password", password);
        page.click("button[type=submit]");
        page.waitForURL("**/learn**");
    }

    /** The backend logs each email when Resend is not set up (QUIZGM_LOG_EMAIL_CODES=true); returns the newest code. */
    static String emailedCode(String email, String kind) throws Exception {
        Pattern sent = Pattern.compile("email to " + Pattern.quote(email) + ": Your Quiz Gm " + kind + " code is (\\d{6})");
        for (int tries = 0; tries < 40; tries++) {
            Matcher match = sent.matcher(Files.readString(Path.of(env("BACKEND_LOG", "../backend.log"))));
            String code = null;
            while (match.find()) code = match.group(1);
            if (code != null) return code;
            Thread.sleep(250);
        }
        throw new AssertionError("No " + kind + " code was emailed to " + email);
    }

    static String env(String name, String fallback) {
        String value = System.getenv(name);
        return value == null || value.isBlank() ? fallback : value;
    }

    private static synchronized void note(String line) {
        try {
            Files.createDirectories(OUT);
            Files.writeString(OUT.resolve("browser-console.log"), line + System.lineSeparator(),
                    StandardOpenOption.CREATE, StandardOpenOption.APPEND);
        } catch (IOException e) {
            throw new IllegalStateException(e);
        }
    }
}
