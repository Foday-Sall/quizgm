package gm.quiz.e2e;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import com.google.gson.JsonArray;
import com.google.gson.JsonElement;
import com.google.gson.JsonParser;
import com.microsoft.playwright.Locator;
import java.sql.DriverManager;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import org.junit.jupiter.api.Test;

/** The signed-in app: home, a full topic quiz played to the result screen, past papers, plus the backend's health and docs. */
class LearnFlowsTest extends BrowserTest {

    @Test
    void homeScreen() {
        signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
        shot("20-learn-home");
    }

    @Test
    void playTopicQuizToTheResult() throws Exception {
        signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
        open("/learn/agriculture");
        shot("21-subject-topics");
        var served = page.waitForResponse(r -> r.url().contains("/api/quiz/questions") || r.url().contains("/api/quiz/practice"),
                () -> page.locator("[aria-label^='Start ']").first().click());
        Map<String, Integer> answerByOptions = answerKeys(JsonParser.parseString(served.text()).getAsJsonArray());
        shot("22-quiz-first-question");
        for (int step = 0; step < 40 && !page.getByText("QUIZ COMPLETE").isVisible(); step++) {
            Locator streak = page.locator("[aria-labelledby='streak-title'] button");
            if (streak.isVisible()) streak.click();
            Locator options = page.locator("button[aria-label^='Answer ']");
            if (options.count() > 0 && options.first().isEnabled()) {
                Integer answer = answerByOptions.get(String.join("|", optionTexts(options)));
                options.nth(answer == null ? 0 : answer).click();
                if (step == 0) shot("23-quiz-answered");
            }
            page.waitForTimeout(800);
        }
        assertThat(page.getByText("QUIZ COMPLETE")).isVisible();
        shot("24-quiz-result");
    }

    @Test
    void pastPapersList() {
        signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
        open("/learn/papers/maths");
        assertThat(page.getByText("WASSCE").first()).isVisible();
        shot("25-past-papers");
    }

    @Test
    void backendHealthAndApiDocs() {
        var api = playwright.request().newContext();
        var health = api.get(API + "/actuator/health");
        assertEquals(200, health.status());
        assertTrue(health.text().contains("UP"), health.text());
        assertEquals(200, api.get(API + "/v3/api-docs").status());
        page.navigate(API + "/swagger-ui.html");
        page.waitForSelector(".swagger-ui");
        shot("26-api-docs");
    }

    /** "option|option|..." to the right option index, read straight from the database for the questions served. */
    private static Map<String, Integer> answerKeys(JsonArray questions) throws Exception {
        var keys = new HashMap<String, Integer>();
        try (var db = DriverManager.getConnection(env("DATABASE_URL", "jdbc:postgresql://localhost:5432/quizgm"),
                env("DATABASE_USER", "quizgm"), env("DATABASE_PASSWORD", ""));
             var query = db.prepareStatement("SELECT answer FROM questions WHERE id = ?")) {
            for (JsonElement item : questions) {
                var question = item.getAsJsonObject();
                query.setLong(1, question.get("id").getAsLong());
                try (var row = query.executeQuery()) {
                    if (!row.next()) continue;
                    var options = new ArrayList<String>();
                    question.getAsJsonArray("options").forEach(o -> options.add(o.getAsString()));
                    keys.put(String.join("|", options), row.getInt(1));
                }
            }
        }
        return keys;
    }

    /** Option text from labels like "Answer B: soil fertility". */
    private static List<String> optionTexts(Locator options) {
        var texts = new ArrayList<String>();
        for (int i = 0; i < options.count(); i++) {
            String label = options.nth(i).getAttribute("aria-label");
            texts.add(label.substring(label.indexOf(':') + 1).trim());
        }
        return texts;
    }
}
