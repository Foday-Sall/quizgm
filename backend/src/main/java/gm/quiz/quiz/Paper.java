package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.util.List;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

/** A past exam paper, imported from the bundled seed files. */
@Entity
@Table(name = "papers")
public class Paper {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    String sourceKey;
    String subject;
    int year;
    String title;
    int questionCount;

    public interface Repo extends JpaRepository<Paper, Long> {

        List<Paper> findAllByOrderByYearDescIdAsc();

        Optional<Paper> findByIdAndSubject(long id, String subject);

        Optional<Paper> findBySourceKey(String sourceKey);
    }
}
