package gm.quiz;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.util.ArrayList;
import java.util.List;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.http.MediaType;
import org.springframework.test.context.DynamicPropertyRegistry;
import org.springframework.test.context.DynamicPropertySource;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;
import org.springframework.test.web.servlet.request.MockMvcRequestBuilders;

/** Runs against a real Postgres started by Testcontainers, the same way the browser talks to the API. */
@SpringBootTest(properties = "quizgm.admin-email=admin@quiz.test")
@Import(TestDatabase.class)
@AutoConfigureMockMvc
class ApiFlowTest {

    /** Made up per run, so no password is written in the code. */
    private static final String ADMIN_PASS = UUID.randomUUID().toString();
    private static final String WRONG_PASS = UUID.randomUUID().toString();

    @DynamicPropertySource
    static void adminAccount(DynamicPropertyRegistry registry) {
        registry.add("quizgm.admin-password", () -> ADMIN_PASS);
    }

    @Autowired
    MockMvc mvc;

    @Autowired
    ObjectMapper json;

    /** One browser: its session cookie and current nonce, updated from every response. */
    private Cookie session;
    private String nonce;

    @Test
    void signedOutRequestsAreRefused() throws Exception {
        call(get("/api/me"), 401);
        // A fresh browser with no session cookie and no nonce.
        session = null;
        nonce = null;
        call(post("/api/login", Map.of("email", "a@b.co", "password", WRONG_PASS)), 403);
    }

    @Test
    void sessionGivesTheFrontendItsBootstrap() throws Exception {
        JsonNode boot = body(call(get("/api/session"), 200));
        assertEquals("/api", boot.get("restUrl").asText());
        assertFalse(boot.get("loggedIn").asBoolean());
        assertFalse(boot.get("nonce").asText().isEmpty());
    }

    @Test
    void playerSignsInPlaysAndIsGraded() throws Exception {
        call(get("/api/nonce"), 200);
        call(post("/api/login", Map.of("email", "admin@quiz.test", "password", WRONG_PASS)), 400);
        JsonNode login = body(call(post("/api/login", Map.of("email", "Admin@Quiz.test", "password", ADMIN_PASS)), 200));
        assertEquals("admin@quiz.test", login.at("/user/email").asText());
        nonce = login.get("nonce").asText();

        String subject = body(call(get("/api/subjects"), 200)).get(0).get("slug").asText();
        JsonNode questions = body(call(get("/api/quiz/questions").param("subject", subject).param("count", "3"), 200));
        assertEquals(3, questions.size());
        assertFalse(questions.get(0).has("answer"));
        var ids = new ArrayList<Long>();
        questions.forEach(q -> ids.add(q.get("id").asLong()));

        call(post("/api/quiz/check", Map.of("questionId", ids.get(0), "choice", 0, "subject", subject)), 200);
        call(post("/api/quiz/check", Map.of("questionId", ids.get(0), "choice", 1, "subject", subject)), 409);
        JsonNode grade = body(call(post("/api/quiz/grade", Map.of("questionIds", ids, "answers", List.of(0, -1, -1),
                "subject", subject, "mode", "topic", "title", "Test")), 200));
        assertEquals(3, grade.get("total").asInt());
        assertTrue(grade.at("/progress/hearts").asInt() <= 4);
        assertTrue(body(call(get("/api/attempts"), 200)).size() >= 1);

        JsonNode papers = body(call(get("/api/papers/paper-list").param("subject", "maths"), 200));
        assertTrue(papers.size() > 0);
        JsonNode paper = body(call(get("/api/papers/paper-questions").param("subject", "maths")
                .param("paper", papers.get(0).get("id").asText()), 200));
        assertTrue(paper.size() > 0);
        assertFalse(paper.get(0).has("answer"));

        call(get("/api/admin/users"), 200);
        call(post("/api/logout", Map.of()), 200);
        call(get("/api/me"), 401);
    }

    private MvcResult call(MockHttpServletRequestBuilder request, int expected) throws Exception {
        if (session != null) request.cookie(session);
        if (nonce != null) request.header("X-WP-Nonce", nonce);
        MvcResult result = mvc.perform(request).andExpect(status().is(expected)).andReturn();
        Cookie fresh = result.getResponse().getCookie("QUIZGM_SESSION");
        if (fresh != null) session = fresh;
        String header = result.getResponse().getHeader("X-Quizgm-Nonce");
        if (header != null) nonce = header;
        return result;
    }

    private MockHttpServletRequestBuilder post(String url, Object body) throws Exception {
        return MockMvcRequestBuilders.post(url).contentType(MediaType.APPLICATION_JSON).content(json.writeValueAsString(body));
    }

    private JsonNode body(MvcResult result) throws Exception {
        return json.readTree(result.getResponse().getContentAsString());
    }
}
