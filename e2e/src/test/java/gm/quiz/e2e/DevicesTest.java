package gm.quiz.e2e;

import static org.junit.jupiter.api.Assertions.assertTrue;

import com.google.gson.JsonParser;
import com.microsoft.playwright.Browser;
import com.microsoft.playwright.BrowserContext;
import com.microsoft.playwright.Locator;
import com.microsoft.playwright.Page;
import com.microsoft.playwright.Playwright;
import com.microsoft.playwright.options.Cookie;
import java.nio.file.Files;
import java.nio.file.Path;
import java.util.ArrayList;
import java.util.List;
import java.util.stream.Stream;
import org.junit.jupiter.api.AfterAll;
import org.junit.jupiter.api.BeforeAll;
import org.junit.jupiter.params.ParameterizedTest;
import org.junit.jupiter.params.provider.MethodSource;

/**
 * Walks every screen on phones, foldables, tablets, split-screen windows and laptops. Each device gets one video
 * (target/devices/NAME.webm) and a screenshot per screen. Every screen is checked for sideways scrolling and for
 * content sticking out past the screen edge; the test fails after the whole tour if any device had such a problem.
 */
class DevicesTest {

    record Device(String name, int width, int height, boolean phone) {
        @Override
        public String toString() {
            return name;
        }
    }

    static Stream<Device> devices() {
        return Stream.of(
                new Device("phone-320x568-small", 320, 568, true),
                new Device("phone-360x640-android", 360, 640, true),
                new Device("phone-375x667-iphone-se", 375, 667, true),
                new Device("phone-390x844-iphone", 390, 844, true),
                new Device("phone-412x915-pixel", 412, 915, true),
                new Device("phone-430x932-large", 430, 932, true),
                new Device("phone-landscape-844x390", 844, 390, true),
                new Device("phone-landscape-667x375", 667, 375, true),
                new Device("fold-folded-280x653", 280, 653, true),
                new Device("fold-open-673x841", 673, 841, true),
                new Device("fold-open-landscape-841x673", 841, 673, true),
                new Device("split-top-412x457", 412, 457, true),
                new Device("split-narrow-320x1024", 320, 1024, true),
                new Device("split-half-tablet-507x1024", 507, 1024, true),
                new Device("split-half-laptop-640x720", 640, 720, false),
                new Device("tablet-768x1024", 768, 1024, true),
                new Device("tablet-820x1180", 820, 1180, true),
                new Device("tablet-landscape-1024x768", 1024, 768, true),
                new Device("tablet-pro-1024x1366", 1024, 1366, true),
                new Device("laptop-1280x720", 1280, 720, false),
                new Device("laptop-1366x768", 1366, 768, false),
                new Device("laptop-1440x900", 1440, 900, false),
                new Device("desktop-1920x1080", 1920, 1080, false));
    }

    static final Path OUT = BrowserTest.OUT;
    static Playwright playwright;
    static Browser browser;
    static List<Cookie> staffCookies = new ArrayList<>();
    static final List<String> layoutProblems = new ArrayList<>();

    @BeforeAll
    static void launch() {
        playwright = Playwright.create();
        browser = playwright.chromium().launch();
        try (BrowserContext login = browser.newContext()) {
            Page page = login.newPage();
            page.navigate(BrowserTest.APP + "/login");
            page.fill("#email", BrowserTest.ADMIN_EMAIL);
            page.fill("#password", BrowserTest.ADMIN_PASSWORD);
            page.click("button[type=submit]");
            page.waitForURL("**/learn**");
            JsonParser.parseString(login.storageState()).getAsJsonObject().getAsJsonArray("cookies").forEach(item -> {
                var c = item.getAsJsonObject();
                staffCookies.add(new Cookie(c.get("name").getAsString(), c.get("value").getAsString())
                        .setDomain(c.get("domain").getAsString())
                        .setPath(c.get("path").getAsString())
                        .setSecure(c.get("secure").getAsBoolean())
                        .setHttpOnly(c.get("httpOnly").getAsBoolean()));
            });
        }
    }

    @AfterAll
    static void shutDown() {
        playwright.close();
    }

    @ParameterizedTest(name = "{0}")
    @MethodSource("devices")
    void everyScreenWorksOn(Device device) throws Exception {
        var options = new Browser.NewContextOptions()
                .setViewportSize(device.width(), device.height())
                .setDeviceScaleFactor(device.phone() ? 2 : 1)
                .setIsMobile(device.phone())
                .setHasTouch(device.phone())
                .setRecordVideoDir(OUT.resolve("videos-raw"))
                .setRecordVideoSize(device.width(), device.height());
        var errors = new ArrayList<String>();
        BrowserContext context = browser.newContext(options);
        context.setDefaultTimeout(8_000);
        Page page = context.newPage();
        page.onPageError(e -> errors.add("page error: " + e));
        page.onResponse(r -> {
            if (r.status() >= 500) errors.add(r.status() + " from " + r.url());
        });
        context.addInitScript(POINTER);
        int[] step = {0};
        Tour tour = (name) -> {
            page.evaluate(BANNER, String.format("%d. %s", step[0] + 1, name.replace('-', ' ')));
            page.waitForTimeout(1500);
            page.screenshot(new Page.ScreenshotOptions()
                    .setPath(OUT.resolve("screenshots/devices/" + device.name() + "/" + String.format("%02d-%s.png", ++step[0], name))));
            for (Object found : (List<?>) page.evaluate(EDGE_CHECK)) layoutProblems.add(device.name() + " / " + name + ": " + found);
        };

        // Signed out
        page.navigate(BrowserTest.APP + "/login");
        tour.look("login");
        typeSlowly(page, "#email", "demo.student@example.com");
        typeSlowly(page, "#password", "not-a-real-password");
        tap(page, page.locator("button[type=submit]"));
        page.waitForTimeout(2000);
        tour.look("login-wrong-password-message");
        page.navigate(BrowserTest.APP + "/signup");
        tour.look("signup");
        var fields = page.locator("input:visible:not([type=password]):not([type=checkbox]):not([type=hidden])");
        for (int i = 0; i < Math.min(fields.count(), 4); i++) typeSlowly(page, fields.nth(i), i == 0 ? "Demo Student" : "demo.student@example.com");
        tour.look("signup-filled-in");
        page.navigate(BrowserTest.APP + "/forgot-password");
        tour.look("forgot-password");
        typeSlowly(page, "input:visible", "demo.student@example.com");
        tour.look("forgot-password-filled-in");
        page.navigate(BrowserTest.APP + "/about");
        tour.look("about");
        page.navigate(BrowserTest.APP + "/privacy");
        tour.look("privacy");
        page.navigate(BrowserTest.APP + "/no-such-page");
        tour.look("not-found");

        // Signed in
        context.addCookies(staffCookies);
        page.navigate(BrowserTest.APP + "/learn");
        page.waitForURL("**/learn**");
        tour.look("learn-home");
        page.navigate(BrowserTest.APP + "/learn/agriculture");
        tour.look("subject-topics");
        if (tap(page.locator("[aria-label^='Start ']").first())) {
            page.waitForTimeout(1500);
            tour.look("quiz-first-question");
            for (int i = 0; i < 4; i++) {
                tap(page.locator("[aria-labelledby='streak-title'] button"));
                Locator option = page.locator("button[aria-label^='Answer ']").first();
                if (!tap(option)) break;
                page.waitForTimeout(1600);
                if (i == 0) tour.look("quiz-answered");
            }
            tour.look("quiz-later-question");
        }

        page.navigate(BrowserTest.APP + "/learn/papers/maths");
        tour.look("papers-start");
        tap(page.getByText("Objective").first());
        tour.look("papers-years");
        tap(page.locator("main button").filter(new Locator.FilterOptions().setHasText(java.util.regex.Pattern.compile("(19|20)\\d\\d"))).first());
        tour.look("papers-rounds");
        tap(page.locator("main button").filter(new Locator.FilterOptions().setHasText(java.util.regex.Pattern.compile("Round|Questions|Start", java.util.regex.Pattern.CASE_INSENSITIVE))).first());
        page.waitForTimeout(1500);
        tour.look("paper-question");
        if (tap(page.locator("button[aria-label^='Answer ']").first())) {
            page.waitForTimeout(1600);
            tour.look("paper-answered");
        }

        context.close();
        Files.createDirectories(OUT.resolve("devices"));
        Files.move(page.video().path(), OUT.resolve("devices/" + device.name() + ".webm"), java.nio.file.StandardCopyOption.REPLACE_EXISTING);
        assertTrue(errors.isEmpty(), device.name() + ": " + errors);
    }

    @org.junit.jupiter.api.AfterAll
    static void noScreenSticksOut() throws Exception {
        Files.createDirectories(OUT);
        Files.write(OUT.resolve("layout-report.txt"), layoutProblems.isEmpty() ? List.of("No layout problems found") : layoutProblems);
        assertTrue(layoutProblems.isEmpty(), "Layout problems:\n" + String.join("\n", layoutProblems));
    }

    interface Tour {
        void look(String name);
    }

    private static void typeSlowly(Page page, String selector, String text) {
        typeSlowly(page, page.locator(selector).first(), text);
    }

    private static void typeSlowly(Page page, Locator field, String text) {
        try {
            tap(page, field);
            field.pressSequentially(text, new Locator.PressSequentiallyOptions().setDelay(70));
            page.waitForTimeout(400);
        } catch (RuntimeException notThere) {
            // a screen without that field is still shown in the video
        }
    }

    /** Moves a visible red dot to the element, so the video shows where it taps, then taps. */
    private static void tap(Page page, Locator element) {
        try {
            element.scrollIntoViewIfNeeded(new Locator.ScrollIntoViewIfNeededOptions().setTimeout(4_000));
            var box = element.boundingBox();
            page.mouse().move(box.x + box.width / 2, box.y + box.height / 2, new com.microsoft.playwright.Mouse.MoveOptions().setSteps(18));
            page.waitForTimeout(450);
            element.click(new Locator.ClickOptions().setTimeout(4_000));
            page.waitForTimeout(600);
        } catch (RuntimeException notThere) {
            // handled by the caller's own check
        }
    }

    /** Taps if the element shows up quickly; returns false instead of failing so the tour reaches every screen it can. */
    private static boolean tap(Locator element) {
        try {
            element.waitFor(new Locator.WaitForOptions().setTimeout(4_000));
            tap(element.page(), element);
            return true;
        } catch (RuntimeException notThere) {
            return false;
        }
    }

    private static final String EDGE_CHECK = """
            () => {
              const width = document.documentElement.clientWidth, out = [];
              if (document.documentElement.scrollWidth > width + 1) out.push('page scrolls sideways: ' + document.documentElement.scrollWidth + ' wide on a ' + width + ' screen');
              for (const el of document.querySelectorAll('body *')) {
                if (out.length > 5) break;
                const box = el.getBoundingClientRect();
                if (box.width === 0 || box.height === 0 || (box.right <= width + 1 && box.left >= -1)) continue;
                const style = getComputedStyle(el);
                if (style.position === 'fixed' || style.visibility === 'hidden' || style.display === 'none') continue;
                let clipped = false;
                for (let p = el.parentElement; p && p !== document.body; p = p.parentElement) {
                  const x = getComputedStyle(p).overflowX;
                  if (['auto', 'scroll', 'hidden', 'clip'].includes(x) && p.getBoundingClientRect().right <= width + 1) { clipped = true; break; }
                }
                if (!clipped) out.push(el.tagName.toLowerCase() + '.' + String(el.className).slice(0, 40) + ' sticks out: ' + Math.round(box.left) + ' to ' + Math.round(box.right) + ' on a ' + width + ' screen');
              }
              return out;
            }""";

    private static final String BANNER = """
            (text) => {
              let bar = document.getElementById('e2e-step');
              if (!bar) {
                bar = document.createElement('div');
                bar.id = 'e2e-step';
                bar.style.cssText = 'position:fixed;left:50%;bottom:6px;transform:translateX(-50%);z-index:2147483647;background:#000c;color:#fff;font:600 12px sans-serif;padding:4px 10px;border-radius:10px;pointer-events:none;max-width:90vw;text-align:center';
                document.body.appendChild(bar);
              }
              bar.textContent = text;
            }""";

    private static final String POINTER = """
            addEventListener('DOMContentLoaded', () => {
              const dot = document.createElement('div');
              dot.style.cssText = 'position:fixed;width:22px;height:22px;margin:-11px 0 0 -11px;border-radius:50%;background:#f004;border:2px solid #f00;z-index:2147483647;pointer-events:none;transition:transform .12s';
              document.documentElement.appendChild(dot);
              addEventListener('mousemove', e => { dot.style.left = e.clientX + 'px'; dot.style.top = e.clientY + 'px'; }, true);
              addEventListener('mousedown', () => dot.style.transform = 'scale(1.8)', true);
              addEventListener('mouseup', () => dot.style.transform = 'scale(1)', true);
            });""";
}
