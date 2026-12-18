package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.Collection;
import java.util.List;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;

/** A practice question; always has an answer key. */
@Entity
@Table(name = "questions")
public class Question {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    Long quizId;
    int position;
    String question;
    @JdbcTypeCode(SqlTypes.JSON)
    List<Object> options;
    Integer answer;
    String explanation;

    protected Question() {}

    Question(Long quizId, int position, String question, List<Object> options, Integer answer, String explanation) {
        this.quizId = quizId;
        this.position = position;
        this.question = question;
        this.options = options;
        this.answer = answer;
        this.explanation = explanation;
    }

    public interface Repo extends JpaRepository<Question, Long> {

        /** The subject, and the topic too unless it is empty. */
        String IN_SCOPE = "q.quizId in (select z.id from Quiz z where z.subject = :subject and (:topic = '' or z.topicId = :topic))";

        @Query("select coalesce(max(q.id), 0) from Question q")
        long maxId();

        @Query("select q from Question q where " + IN_SCOPE + " and q.id >= :start order by q.id")
        List<Question> fromId(String subject, String topic, long start, Pageable page);

        @Query("select q from Question q where " + IN_SCOPE + " and q.id < :start order by q.id")
        List<Question> beforeId(String subject, String topic, long start, Pageable page);

        @Query("select q from Question q where " + IN_SCOPE + " and q.id in :ids")
        List<Question> findInScope(String subject, String topic, Collection<Long> ids);
    }
}
