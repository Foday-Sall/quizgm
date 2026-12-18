package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** A topic quiz within a subject. */
@Entity
@Table(name = "quizzes")
public class Quiz {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String subject;
    String topicId;
    String title;
    String description;
    int sortOrder;
    String difficulty;
    int questionCount;

    protected Quiz() {}

    Quiz(String subject, String topicId, String title, String description, int sortOrder, String difficulty) {
        this.subject = subject;
        this.topicId = topicId;
        this.title = title;
        this.description = description;
        this.sortOrder = sortOrder;
        this.difficulty = difficulty;
    }

    public interface Repo extends JpaRepository<Quiz, Long> {

        List<Quiz> findAllByOrderBySubjectAscSortOrderAsc();

        Optional<Quiz> findBySubjectAndTopicId(String subject, String topicId);

        boolean existsBySubject(String subject);

        @Modifying
        @Transactional
        @Query("update Quiz z set z.questionCount = (select count(q) from Question q where q.quizId = z.id)")
        void recount();
    }
}
