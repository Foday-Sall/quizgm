package gm.quiz;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.context.annotation.Import;
import org.springframework.core.io.ClassPathResource;
import org.springframework.jdbc.core.JdbcTemplate;

/** Boots the app on an empty database and checks the locked WASSCE papers imported completely and consistently. */
@SpringBootTest
@Import(TestDatabase.class)
class WassceImportTest {

    @Autowired
    JdbcTemplate db;

    private long count(String sql) {
        return db.queryForObject(sql, Long.class);
    }

    @Test
    void everyPaperAndQuestionIsImported() {
        assertEquals(165, count("SELECT count(*) FROM papers"));
        assertEquals(9280, count("SELECT count(*) FROM paper_questions"));
        assertEquals(0, count("SELECT count(*) FROM papers p WHERE p.question_count <> (SELECT count(*) FROM paper_questions q WHERE q.paper_id = p.id)"));
        assertEquals(7, count("SELECT count(DISTINCT subject) FROM papers"));
    }

    @Test
    void answersPointAtRealOptions() {
        assertEquals(0, count("SELECT count(*) FROM paper_questions WHERE answer >= jsonb_array_length(options) OR jsonb_array_length(options) < 2"));
        assertEquals(0, count("SELECT count(*) FROM paper_questions WHERE btrim(question) = ''"));
    }

    @Test
    void onlyTheSourcesOwnGapsHaveNoAnswer() {
        assertEquals(92, count("SELECT count(*) FROM paper_questions WHERE answer IS NULL"));
        assertEquals(50, count("SELECT count(*) FROM paper_questions q JOIN papers p ON p.id = q.paper_id WHERE p.source_key = 'wassce:english:2021' AND q.answer IS NULL"));
    }

    @Test
    void everyFigureFileExists() {
        var images = db.queryForList("SELECT DISTINCT image FROM paper_questions WHERE image IS NOT NULL", String.class);
        assertTrue(images.size() > 100);
        images.forEach(path -> assertTrue(new ClassPathResource("static" + path).exists(), path));
    }
}
