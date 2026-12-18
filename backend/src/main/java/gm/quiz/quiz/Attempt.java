package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import java.util.Collection;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** A graded quiz result; each player keeps their latest 30. */
@Entity
@Table(name = "attempts")
public class Attempt {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    Long userId;
    Long quizId;
    String subject;
    String topicId;
    String title;
    String mode;
    int score;
    int totalQuestions;
    OffsetDateTime createdAt;

    protected Attempt() {}

    Attempt(long userId, Long quizId, String subject, String topicId, String title, String mode, int score, int totalQuestions) {
        this.userId = userId;
        this.quizId = quizId;
        this.subject = subject;
        this.topicId = topicId;
        this.title = title;
        this.mode = mode;
        this.score = score;
        this.totalQuestions = totalQuestions;
        this.createdAt = OffsetDateTime.now();
    }

    public interface Repo extends JpaRepository<Attempt, Long> {

        List<Attempt> findTop30ByUserIdOrderByCreatedAtDescIdDesc(long userId);

        @Modifying
        @Transactional
        @Query("delete from Attempt a where a.userId = :userId and a.id not in :keep")
        void keepOnly(long userId, Collection<Long> keep);
    }
}
