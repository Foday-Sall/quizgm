package gm.quiz.auth;

import java.time.OffsetDateTime;
import java.util.Optional;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Repository;

@Repository
public class Users {

    public record User(long id, String email, String passwordHash, String name, String role, boolean emailVerified,
            String googleSub, String avatarFile, Long avatarVersion, OffsetDateTime lockedUntil) {

        public boolean isAdmin() {
            return "ADMIN".equals(role);
        }

        public boolean isLocked() {
            return lockedUntil != null && lockedUntil.isAfter(OffsetDateTime.now());
        }

        public Player player() {
            return new Player(id, email, role);
        }

        public Profile profile() {
            return new Profile(name, email, avatarFile == null ? null : "/api/profile/avatar?v=" + avatarVersion);
        }
    }

    /** The profile shape the app expects. */
    public record Profile(String name, String email, String avatarUrl) {}

    private static final String COLUMNS =
            "id, email, password_hash, name, role, email_verified, google_sub, avatar_file, avatar_version, locked_until";

    private final JdbcClient db;

    Users(JdbcClient db) {
        this.db = db;
    }

    public Optional<User> byEmail(String email) {
        return db.sql("SELECT " + COLUMNS + " FROM users WHERE email = ?").param(email).query(User.class).optional();
    }

    public Optional<User> byId(long id) {
        return db.sql("SELECT " + COLUMNS + " FROM users WHERE id = ?").param(id).query(User.class).optional();
    }

    public long create(String email, String passwordHash, String name, String role, boolean verified, String method) {
        return db.sql("INSERT INTO users (email, password_hash, name, role, email_verified, auth_method) VALUES (?, ?, ?, ?, ?, ?) RETURNING id")
                .params(email, passwordHash, name, role, verified, method)
                .query(Long.class).single();
    }

    public void markVerified(long id) {
        db.sql("UPDATE users SET email_verified = TRUE WHERE id = ?").param(id).update();
    }

    public void setPassword(long id, String passwordHash) {
        db.sql("UPDATE users SET password_hash = ? WHERE id = ?").params(passwordHash, id).update();
    }

    public void linkGoogle(long id, String sub) {
        db.sql("UPDATE users SET email_verified = TRUE, google_sub = ?, auth_method = 'google' WHERE id = ?").params(sub, id).update();
    }

    public void setAvatar(long id, String file, Long version) {
        db.sql("UPDATE users SET avatar_file = ?, avatar_version = ? WHERE id = ?").params(file, version, id).update();
    }

    public void signedIn(long id) {
        db.sql("UPDATE users SET last_sign_in = now() WHERE id = ?").param(id).update();
    }

    /** Five free failures a day, then a lock that doubles from 30 seconds up to an hour. */
    public void recordFailure(long id) {
        db.sql("""
                UPDATE users SET failed_logins = f.n, failed_at = now(),
                    locked_until = CASE WHEN f.n < 5 THEN NULL
                        ELSE now() + make_interval(secs => LEAST(3600, 30 * power(2, LEAST(7, f.n - 5)))) END
                FROM (SELECT id, CASE WHEN failed_at IS NULL OR failed_at < now() - interval '1 day'
                        THEN 1 ELSE failed_logins + 1 END AS n FROM users WHERE id = ?) f
                WHERE users.id = f.id
                """).param(id).update();
    }

    public void clearFailures(long id) {
        db.sql("UPDATE users SET failed_logins = 0, failed_at = NULL, locked_until = NULL WHERE id = ?").param(id).update();
    }
}
