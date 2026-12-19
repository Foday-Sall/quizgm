package gm.quiz.e2e;

import static com.microsoft.playwright.assertions.PlaywrightAssertions.assertThat;
import static org.junit.jupiter.api.Assertions.assertEquals;

import java.util.UUID;
import org.junit.jupiter.api.MethodOrderer;
import org.junit.jupiter.api.Order;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.TestMethodOrder;

/** Every way in and out: sign-up with the emailed code, wrong password, sign-in, sign-out, reset, staff, Google. */
@TestMethodOrder(MethodOrderer.OrderAnnotation.class)
class AuthFlowsTest extends BrowserTest {

    static final String EMAIL = "student-" + UUID.randomUUID().toString().substring(0, 8) + "@e2e.test";
    static final String FIRST_PASSWORD = "Quizgm" + UUID.randomUUID().toString().substring(0, 8) + "A1";
    static final String NEW_PASSWORD = "Reset" + UUID.randomUUID().toString().substring(0, 8) + "B2";

    @Test
    @Order(1)
    void signUpVerifyTheEmailedCodeAndLand() throws Exception {
        open("/signup");
        shot("01-signup-details");
        page.fill("#name", "E2E Student");
        page.fill("#signup-email", EMAIL);
        page.getByRole(com.microsoft.playwright.options.AriaRole.BUTTON, new com.microsoft.playwright.Page.GetByRoleOptions().setName("Next")).click();
        page.fill("#signup-password", FIRST_PASSWORD);
        page.fill("#confirm", FIRST_PASSWORD);
        shot("02-signup-password");
        page.click("button[type=submit]");
        page.waitForSelector("#verify-code");
        shot("03-signup-enter-code");
        page.fill("#verify-code", emailedCode(EMAIL, "verification"));
        page.click("button[type=submit]");
        page.waitForURL("**/learn**");
        shot("04-learn-after-signup");
    }

    @Test
    @Order(2)
    void wrongPasswordIsRefused() {
        open("/login");
        page.fill("#email", EMAIL);
        page.fill("#password", "not-the-password-1");
        page.click("button[type=submit]");
        assertThat(page.getByText("That email and password combination is not right")).isVisible();
        shot("05-login-wrong-password");
    }

    @Test
    @Order(3)
    void signInAndOut() {
        signIn(EMAIL, FIRST_PASSWORD);
        shot("06-learn-after-sign-in");
        open("/logout");
        page.waitForURL(url -> !url.contains("/logout"));
        open("/learn");
        page.waitForURL("**/login**");
        shot("07-signed-out");
    }

    @Test
    @Order(4)
    void forgotPasswordWithTheEmailedCode() throws Exception {
        open("/forgot-password");
        page.fill("#email", EMAIL);
        shot("08-forgot-password");
        page.click("button[type=submit]");
        page.waitForSelector("input[autocomplete='one-time-code']");
        page.locator("input[autocomplete='one-time-code']").pressSequentially(emailedCode(EMAIL, "password reset"));
        page.fill("#password", NEW_PASSWORD);
        page.fill("#confirm", NEW_PASSWORD);
        shot("09-reset-password");
        page.click("button[type=submit]");
        page.waitForURL("**/login**");
        signIn(EMAIL, NEW_PASSWORD);
        shot("10-signed-in-with-new-password");
    }

    @Test
    @Order(5)
    void staffSignInAndPlayerList() {
        signIn(ADMIN_EMAIL, ADMIN_PASSWORD);
        var players = page.request().get(APP + "/api/admin/users");
        assertEquals(200, players.status(), players.text());
        shot("11-staff-signed-in");
    }

    @Test
    @Order(6)
    void googleWithoutKeysSaysSo() {
        open("/login");
        page.getByText("Continue with Google").click();
        page.waitForURL("**/auth/callback**");
        assertThat(page.getByText("Google sign-in is not configured yet.")).isVisible();
        shot("12-google-not-configured");
    }
}
