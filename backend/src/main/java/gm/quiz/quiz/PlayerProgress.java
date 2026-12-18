package gm.quiz.quiz;

import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.LockModeType;
import jakarta.persistence.Table;
import java.time.LocalDate;
import java.time.OffsetDateTime;
import java.util.Map;
import org.hibernate.annotations.JdbcTypeCode;
import org.hibernate.type.SqlTypes;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** A player's hearts, XP, streak and best score per topic. */
@Entity
@Table(name = "progress")
public class PlayerProgress {

    @Id
    Long userId;
    int hearts;
    OffsetDateTime heartsRefillFrom;
    int xp;
    int streak;
    LocalDate lastPlayed;
    String examSystem;
    @JdbcTypeCode(SqlTypes.JSON)
    Map<String, Object> completed;
    OffsetDateTime updatedAt;

    public interface Repo extends JpaRepository<PlayerProgress, Long> {

        /** Creates the row with its defaults without racing a concurrent request. */
        @Modifying
        @Transactional
        @Query(value = "INSERT INTO progress (user_id) VALUES (:userId) ON CONFLICT DO NOTHING", nativeQuery = true)
        void ensure(long userId);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("select p from PlayerProgress p where p.userId = :userId")
        PlayerProgress lock(long userId);
    }
}
