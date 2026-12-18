package gm.quiz.quiz;

import com.fasterxml.jackson.databind.ObjectMapper;
import gm.quiz.auth.Forms;
import gm.quiz.auth.Users;
import gm.quiz.config.QuizGmProperties;
import jakarta.persistence.EntityManager;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.Arrays;
import java.util.Comparator;
import java.util.HashMap;
import java.util.HexFormat;
import java.util.List;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.boot.ApplicationArguments;
import org.springframework.boot.ApplicationRunner;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.support.TransactionTemplate;

/** On start-up: practice quizzes once, each bundled paper file when its content changes, and the first admin. */
@Component
public class SeedRunner implements ApplicationRunner {

    record QuizSeed(String subject, String topicId, String title, String description, Integer order, String difficulty) {}

    record QuestionSeed(String topicId, int position, String question, List<Object> options, Integer answer, String explanation) {}

    record PaperQuestionSeed(int position, Integer number, String section, String instruction, String question, List<Object> options,
            Integer answer, String explanation, Integer passageId, String passageSection, String passageText, String image) {}

    record PaperSeed(String sourceKey, String subject, int year, String title, int questionCount, List<PaperQuestionSeed> questions) {}

    private static final Logger log = LoggerFactory.getLogger(SeedRunner.class);
    private static final PathMatchingResourcePatternResolver RESOURCES = new PathMatchingResourcePatternResolver();

    private final EntityManager em;
    private final TransactionTemplate tx;
    private final ObjectMapper json;
    private final Quiz.Repo quizzes;
    private final Question.Repo questions;
    private final Paper.Repo papers;
    private final PaperQuestion.Repo paperQuestions;
    private final SeedFile.Repo seedFiles;
    private final Users users;
    private final ContentService content;
    private final QuizGmProperties props;
    private final PasswordEncoder encoder;

    SeedRunner(EntityManager em, TransactionTemplate tx, ObjectMapper json, Quiz.Repo quizzes, Question.Repo questions, Paper.Repo papers,
            PaperQuestion.Repo paperQuestions, SeedFile.Repo seedFiles, Users users, ContentService content, QuizGmProperties props,
            PasswordEncoder encoder) {
        this.em = em;
        this.tx = tx;
        this.json = json;
        this.quizzes = quizzes;
        this.questions = questions;
        this.papers = papers;
        this.paperQuestions = paperQuestions;
        this.seedFiles = seedFiles;
        this.users = users;
        this.content = content;
        this.props = props;
        this.encoder = encoder;
    }

    @Override
    public void run(ApplicationArguments args) {
        tx.executeWithoutResult(status -> {
            // One instance seeds; others starting at the same moment skip.
            if (!Boolean.TRUE.equals(em.createNativeQuery("SELECT pg_try_advisory_xact_lock(7340012)").getSingleResult())) return;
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
        if (quizzes.count() > 0) return;
        var saved = quizzes.saveAll(Arrays.stream(json.readValue(read("seed/quizzes.json"), QuizSeed[].class))
                .map(q -> new Quiz(q.subject(), q.topicId(), q.title(), q.description() == null ? "" : q.description(),
                        q.order() == null ? 0 : q.order(), q.difficulty() == null ? "" : q.difficulty()))
                .toList());
        var idByTopic = new HashMap<String, Long>();
        saved.forEach(z -> idByTopic.put(z.topicId, z.id));
        var rows = Arrays.stream(json.readValue(read("seed/questions.json"), QuestionSeed[].class))
                .filter(q -> q.answer() != null && idByTopic.containsKey(q.topicId()))
                .map(q -> new Question(idByTopic.get(q.topicId()), q.position(), q.question(), q.options(), q.answer(),
                        q.explanation() == null ? "" : q.explanation()))
                .toList();
        questions.saveAll(rows);
        em.flush();
        quizzes.recount();
        log.info("Seeded {} quizzes and {} questions", saved.size(), rows.size());
    }

    private void importPapers() throws IOException {
        Resource[] files = RESOURCES.getResources("classpath*:seed/papers/*/*.json");
        Arrays.sort(files, Comparator.comparing(SeedRunner::nameOf));
        int imported = 0;
        for (Resource file : files) {
            String name = nameOf(file);
            byte[] bytes = file.getContentAsByteArray();
            String hash = sha256(bytes);
            if (seedFiles.findById(name).map(f -> f.hash.equals(hash)).orElse(false)) continue;
            var seed = json.readValue(bytes, PaperSeed.class);
            Paper paper = papers.findBySourceKey(seed.sourceKey()).orElseGet(Paper::new);
            paper.sourceKey = seed.sourceKey();
            paper.subject = seed.subject();
            paper.year = seed.year();
            paper.title = seed.title();
            paper.questionCount = seed.questionCount();
            long paperId = papers.save(paper).id;
            paperQuestions.deleteByPaper(paperId);
            paperQuestions.saveAll(seed.questions().stream().map(q -> {
                var row = new PaperQuestion();
                row.paperId = paperId;
                row.position = q.position();
                row.number = q.number();
                row.section = q.section();
                row.instruction = q.instruction();
                row.question = q.question();
                row.options = q.options();
                row.answer = q.answer();
                row.explanation = q.explanation();
                row.passageId = q.passageId();
                row.passageSection = q.passageSection();
                row.passageText = q.passageText();
                row.image = q.image();
                return row;
            }).toList());
            seedFiles.save(new SeedFile(name, hash));
            // Keeps memory flat across 165 papers.
            em.flush();
            em.clear();
            imported++;
        }
        log.info("Past papers: {} bundled, {} imported now", files.length, imported);
    }

    /** Staff account from QUIZGM_ADMIN_EMAIL and its matching password variable; created once, never overwritten. */
    private void createAdmin() {
        String email = Forms.email(props.adminEmail());
        if (email == null || !QuizGmProperties.present(props.adminPassword()) || users.byEmail(email).isPresent()) return;
        users.create(email, encoder.encode(props.adminPassword()), "Admin", "ADMIN", true, "email");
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
