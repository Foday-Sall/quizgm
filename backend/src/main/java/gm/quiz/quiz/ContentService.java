package gm.quiz.quiz;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import org.springframework.cache.annotation.CacheEvict;
import org.springframework.cache.annotation.Cacheable;
import org.springframework.stereotype.Service;

/** Subject and paper lists change only when content is imported, so they are cached until the next import. */
@Service
public class ContentService {

    public record QuizCard(String id, String title, String difficulty, int questionCount) {}

    public record Subject(String slug, List<QuizCard> quizzes) {}

    public record PaperCard(long id, int year, String title, int questions) {}

    private final Quiz.Repo quizzes;
    private final Paper.Repo papers;

    ContentService(Quiz.Repo quizzes, Paper.Repo papers) {
        this.quizzes = quizzes;
        this.papers = papers;
    }

    @Cacheable("subjects")
    public List<Subject> subjects() {
        var bySubject = new LinkedHashMap<String, List<QuizCard>>();
        for (Quiz z : quizzes.findAllByOrderBySubjectAscSortOrderAsc()) {
            bySubject.computeIfAbsent(z.subject, k -> new ArrayList<>()).add(new QuizCard(z.topicId, z.title, z.difficulty, z.questionCount));
        }
        return bySubject.entrySet().stream().map(e -> new Subject(e.getKey(), e.getValue())).toList();
    }

    @Cacheable("papers")
    public Map<String, List<PaperCard>> papersBySubject() {
        var bySubject = new LinkedHashMap<String, List<PaperCard>>();
        for (Paper p : papers.findAllByOrderByYearDescIdAsc()) {
            bySubject.computeIfAbsent(p.subject, k -> new ArrayList<>()).add(new PaperCard(p.id, p.year, p.title, p.questionCount));
        }
        return bySubject;
    }

    @CacheEvict(value = {"subjects", "papers"}, allEntries = true)
    public void forget() {}
}
