package gm.quiz.quiz;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Service;

/** Subject and paper lists change only when content is imported, so they are cached until the next import. */
@Service
public class ContentService {

    public record Quiz(String id, String title, String difficulty, int questionCount) {}

    public record Subject(String slug, List<Quiz> quizzes) {}

    public record Paper(long id, int year, String title, int questions) {}

    private final JdbcClient db;

    ContentService(JdbcClient db) {
        this.db = db;
    }

    @Cacheable("subjects")
    public List<Subject> subjects() {
        var bySubject = new LinkedHashMap<String, List<Quiz>>();
        db.sql("SELECT subject, topic_id, title, difficulty, question_count FROM quizzes ORDER BY subject, sort_order")
                .query(rs -> {
                    bySubject.computeIfAbsent(rs.getString(1), k -> new ArrayList<>())
                            .add(new Quiz(rs.getString(2), rs.getString(3), rs.getString(4), rs.getInt(5)));
                });
        return bySubject.entrySet().stream().map(e -> new Subject(e.getKey(), e.getValue())).toList();
    }

    @Cacheable("papers")
    public Map<String, List<Paper>> papersBySubject() {
        var bySubject = new LinkedHashMap<String, List<Paper>>();
        db.sql("SELECT id, subject, year, title, question_count FROM papers ORDER BY year DESC, id")
                .query(rs -> {
                    bySubject.computeIfAbsent(rs.getString(2), k -> new ArrayList<>())
                            .add(new Paper(rs.getLong(1), rs.getInt(3), rs.getString(4), rs.getInt(5)));
                });
        return bySubject;
    }

    @CacheEvict(value = {"subjects", "papers"}, allEntries = true)
    public void forget() {}
}
