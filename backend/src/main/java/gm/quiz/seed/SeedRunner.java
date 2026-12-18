package gm.quiz.seed;

import com.fasterxml.jackson.databind.ObjectMapper;
import gm.quiz.auth.Forms;
import gm.quiz.config.QuizGmProperties;
import gm.quiz.quiz.ContentService;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.sql.Types;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HexFormat;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.jdbc.core.JdbcTemplate;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/** On start-up: practice quizzes once, each bundled paper file when its content changes, and the first admin. */
@Component
public class SeedRunner implements ApplicationRunner {

    record Quiz(String subject, String topicId, String title, String description, Integer order, String difficulty) {}

    record Question(String topicId, int position, String question, List<Object> options, Integer answer, String explanation) {}

    record PaperQuestion(int position, Integer number, String section, String instruction, String question, List<Object> options,
            Integer answer, String explanation, Integer passageId, String passageSection, String passageText, String image) {}

    record Paper(String sourceKey, String subject, int year, String title, int questionCount, List<PaperQuestion> questions) {}

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);
    private static final PathMatchingResourcePatternResolver RESOURCES = new PathMatchingResourcePatternResolver();

    private final JdbcClient db;
    private final JdbcTemplate jdbc;
    private final TransactionTemplate tx;
    private final ObjectMapper json;
    private final ContentService content;
    private final QuizGmProperties props;
    private final PasswordEncoder encoder;

    SeedRunner(JdbcClient db, JdbcTemplate jdbc, TransactionTemplate tx, ObjectMapper json, ContentService content,
            QuizGmProperties props, PasswordEncoder encoder) {
        this.db = db;
        this.jdbc = jdbc;
        this.tx = tx;
        this.json = json;
        this.content = content;
        this.props = props;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        tx.executeWithoutResult(status -> {
            // One instance seeds; others starting at the same moment skip.
            if (!db.sql("SELECT pg_try_advisory_xact_lock(7340012)").query(Boolean.class).single()) return;
            try {
                seedQuizzes();
                importPapers();
                createAdmin();
            } catch (IOException e) {
                throw new UncheckedIOException(e);
            }
        });
        content.forget();
    }

    private void seedQuizzes() throws IOException {
        if (db.sql("SELECT EXISTS (SELECT 1 FROM quizzes)").query(Boolean.class).single()) return;
        var quizzes = Arrays.asList(json.readValue(read("seed/quizzes.json"), Quiz[].class));
        jdbc.batchUpdate("INSERT INTO quizzes (subject, topic_id, title, description, sort_order, difficulty) VALUES (?, ?, ?, ?, ?, ?)",
                quizzes, 500, (ps, q) -> {
                    ps.setString(1, q.subject());
                    ps.setString(2, q.topicId());
                    ps.setString(3, q.title());
                    ps.setString(4, q.description() == null ? "" : q.description());
                    ps.setInt(5, q.order() == null ? 0 : q.order());
                    ps.setString(6, q.difficulty() == null ? "" : q.difficulty());
                });
        var questions = Arrays.stream(json.readValue(read("seed/questions.json"), Question[].class)).filter(q -> q.answer() != null).toList();
        jdbc.batchUpdate("INSERT INTO questions (quiz_id, position, question, options, answer, explanation) "
                + "SELECT id, ?, ?, ?::jsonb, ?, ? FROM quizzes WHERE topic_id = ?", questions, 500, (ps, q) -> {
                    ps.setInt(1, q.position());
                    ps.setString(2, q.question());
                    ps.setString(3, jsonText(q.options()));
                    ps.setInt(4, q.answer());
                    ps.setString(5, q.explanation() == null ? "" : q.explanation());
                    ps.setString(6, q.topicId());
                });
        db.sql("UPDATE quizzes z SET question_count = (SELECT COUNT(*) FROM questions q WHERE q.quiz_id = z.id)").update();
        log.info("Seeded {} quizzes and {} questions", quizzes.size(), questions.size());
    }

    private void importPapers() throws IOException {
        Resource[] files = RESOURCES.getResources("classpath*:seed/papers/*/*.json");
        Arrays.sort(files, Comparator.comparing(SeedRunner::nameOf));
        int imported = 0;
        for (Resource file : files) {
            String name = nameOf(file);
            byte[] bytes = file.getContentAsByteArray();
            String hash = sha256(bytes);
            if (hash.equals(db.sql("SELECT hash FROM seed_files WHERE name = ?").param(name).query(String.class).optional().orElse(null))) continue;
            var paper = json.readValue(bytes, Paper.class);
            long id = db.sql("INSERT INTO papers (source_key, subject, year, title, question_count) VALUES (?, ?, ?, ?, ?) "
                            + "ON CONFLICT (source_key) DO UPDATE SET subject = EXCLUDED.subject, year = EXCLUDED.year, "
                            + "title = EXCLUDED.title, question_count = EXCLUDED.question_count RETURNING id")
                    .params(paper.sourceKey(), paper.subject(), paper.year(), paper.title(), paper.questionCount())
                    .query(Long.class).single();
            db.sql("DELETE FROM paper_questions WHERE paper_id = ?").param(id).update();
            jdbc.batchUpdate("INSERT INTO paper_questions (paper_id, position, number, section, instruction, question, options, answer, "
                    + "explanation, passage_id, passage_section, passage_text, image) VALUES (?, ?, ?, ?, ?, ?, ?::jsonb, ?, ?, ?, ?, ?, ?)",
                    paper.questions(), 500, (ps, q) -> {
                        ps.setLong(1, id);
                        ps.setInt(2, q.position());
                        ps.setObject(3, q.number(), Types.INTEGER);
                        ps.setString(4, q.section());
                        ps.setString(5, q.instruction());
                        ps.setString(6, q.question());
                        ps.setString(7, jsonText(q.options()));
                        ps.setObject(8, q.answer(), Types.SMALLINT);
                        ps.setString(9, q.explanation());
                        ps.setObject(10, q.passageId(), Types.INTEGER);
                        ps.setString(11, q.passageSection());
                        ps.setString(12, q.passageText());
                        ps.setString(13, q.image());
                    });
            db.sql("INSERT INTO seed_files (name, hash) VALUES (?, ?) ON CONFLICT (name) DO UPDATE SET hash = EXCLUDED.hash")
                    .params(name, hash).update();
            imported++;
        }
        log.info("Past papers: {} bundled, {} imported now", files.length, imported);
    }

    /** Staff account from QUIZGM_ADMIN_EMAIL and its matching password variable; created once, never overwritten. */
    private void createAdmin() {
        String email = Forms.email(props.adminEmail());
        if (email == null || !QuizGmProperties.present(props.adminPassword())) return;
        db.sql("INSERT INTO users (email, password_hash, name, role, email_verified) VALUES (?, ?, 'Admin', 'ADMIN', TRUE) "
                + "ON CONFLICT (email) DO NOTHING").params(email, encoder.encode(props.adminPassword())).update();
    }

    private String jsonText(Object value) {
        try {
            return json.writeValueAsString(value);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static byte[] read(String path) throws IOException {
        return RESOURCES.getResource("classpath:" + path).getContentAsByteArray();
    }

    /** "maths/2019.json" from the resource's URL, the same whether it is in a folder or in the jar. */
    private static String nameOf(Resource file) {
        try {
            String url = file.getURL().toString();
            return url.substring(url.lastIndexOf("seed/papers/") + "seed/papers/".length());
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
