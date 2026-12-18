package gm.quiz.auth;

import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Modifying;
import org.springframework.data.jpa.repository.Query;
import org.springframework.transaction.annotation.Transactional;

@Transactional
public interface Users extends JpaRepository<User, Long> {

    /** The profile shape the app expects. */
    record Profile(String name, String email, String avatarUrl) {}

    Optional<User> findByEmail(String email);

    default Optional<User> byEmail(String email) {
        return findByEmail(email);
    }

    default Optional<User> byId(long id) {
        return findById(id);
    }

    default long create(String email, String passwordHash, String name, String role, boolean verified, String method) {
        return save(new User(email, passwordHash, name, role, verified, method)).id();
    }

    @Modifying
    @Query("update User u set u.emailVerified = true where u.id = :id")
    void markVerified(long id);

    @Modifying
    @Query("update User u set u.passwordHash = :hash where u.id = :id")
    void setPassword(long id, String hash);

    @Modifying
    @Query("update User u set u.emailVerified = true, u.googleSub = :sub, u.authMethod = 'google' where u.id = :id")
    void linkGoogle(long id, String sub);

    @Modifying
    @Query("update User u set u.avatarFile = :file, u.avatarVersion = :version where u.id = :id")
    void setAvatar(long id, String file, Long version);

    @Modifying
    @Query("update User u set u.role = :role where u.id = :id")
    int setRole(long id, String role);

    @Modifying
    @Query(value = "UPDATE users SET last_sign_in = now() WHERE id = :id", nativeQuery = true)
    void signedIn(long id);

    /** Five free failures a day, then a lock that doubles from 30 seconds up to an hour. */
    @Modifying
    @Query(value = """
            UPDATE users SET failed_logins = f.n, failed_at = now(),
                locked_until = CASE WHEN f.n < 5 THEN NULL
                    ELSE now() + make_interval(secs => LEAST(3600, 30 * power(2, LEAST(7, f.n - 5)))) END
            FROM (SELECT id, CASE WHEN failed_at IS NULL OR failed_at < now() - interval '1 day'
                    THEN 1 ELSE failed_logins + 1 END AS n FROM users WHERE id = :id) f
            WHERE users.id = f.id
            """, nativeQuery = true)
    void recordFailure(long id);

    @Modifying
    @Query(value = "UPDATE users SET failed_logins = 0, failed_at = NULL, locked_until = NULL WHERE id = :id", nativeQuery = true)
    void clearFailures(long id);
}
