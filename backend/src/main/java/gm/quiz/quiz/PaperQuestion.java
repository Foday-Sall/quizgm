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
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** A past-paper question; the answer key may be missing, and some share a reading passage. */
@Entity
@Table(name = "paper_questions")
public class PaperQuestion {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    Long id;
    Long paperId;
    int position;
    Integer number;
    String section;
    String instruction;
    String question;
    @JdbcTypeCode(SqlTypes.JSON)
    List<Object> options;
    Integer answer;
    String explanation;
    Integer passageId;
    String passageSection;
    String passageText;
    String image;

    public interface Repo extends JpaRepository<PaperQuestion, Long> {

        List<PaperQuestion> findByPaperIdOrderByPositionAscIdAsc(long paperId);

        List<PaperQuestion> findByPaperIdAndIdIn(long paperId, Collection<Long> ids);

        @Modifying
        @Transactional
        @Query("delete from PaperQuestion p where p.paperId = :paperId")
        void deleteByPaper(long paperId);
    }
}
