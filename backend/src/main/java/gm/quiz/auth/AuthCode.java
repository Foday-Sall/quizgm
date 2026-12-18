package gm.quiz.auth;

import jakarta.persistence.Embeddable;
import jakarta.persistence.EmbeddedId;
import jakarta.persistence.Entity;
import jakarta.persistence.LockModeType;
import jakarta.persistence.Table;
import java.io.Serializable;
import java.time.OffsetDateTime;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Lock;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

/** One emailed code per user and purpose ('otp' or 'reset'), with its send and guess counters. */
@Entity
@Table(name = "auth_codes")
public class AuthCode {

    @Embeddable
    public record Key(Long userId, String purpose) implements Serializable {}

    @EmbeddedId
    Key key;
    String hash;
    OffsetDateTime expiresAt;
    int attempts;
    OffsetDateTime sentAt;
    OffsetDateTime windowStarted;
    int sendCount;

    protected AuthCode() {}

    @Transactional
    public interface Repo extends JpaRepository<AuthCode, Key> {

        /** Creates the row if missing without racing a concurrent request. */
        @Modifying
        @Query(value = "INSERT INTO auth_codes (user_id, purpose) VALUES (:userId, :purpose) ON CONFLICT DO NOTHING", nativeQuery = true)
        void ensure(long userId, String purpose);

        @Lock(LockModeType.PESSIMISTIC_WRITE)
        @Query("select c from AuthCode c where c.key = :key")
        AuthCode lock(Key key);

        @Modifying(clearAutomatically = true)
        @Query("update AuthCode c set c.attempts = c.attempts + 1 where c.key = :key and c.attempts < 5")
        int spendAttempt(Key key);
    }
}
