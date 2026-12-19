package gm.quiz.auth;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import java.time.OffsetDateTime;
import lombok.AccessLevel;
import lombok.Getter;
import lombok.NoArgsConstructor;
import lombok.experimental.Accessors;

/** A player or staff account. Sign-in counters are left unmapped and change through Users' queries. */
@Entity
@Table(name = "users")
@Getter
@Accessors(fluent = true)
@NoArgsConstructor(access = AccessLevel.PROTECTED)
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    private String email;
    private String passwordHash;
    private String name;
    private String role;
    private boolean emailVerified;
    private String authMethod;
    private String googleSub;
    private String avatarFile;
    private Long avatarVersion;
    private OffsetDateTime lockedUntil;
    /** Written by the database: its default, and Users.signedIn. */
    @Column(insertable = false, updatable = false)
    private OffsetDateTime lastSignIn;
    @Column(insertable = false, updatable = false)
    private OffsetDateTime createdAt;

    User(String email, String passwordHash, String name, String role, boolean emailVerified, String authMethod) {
        this.email = email;
        this.passwordHash = passwordHash;
        this.name = name;
        this.role = role;
        this.emailVerified = emailVerified;
        this.authMethod = authMethod;
    }

    public boolean isAdmin() {
        return "ADMIN".equals(role);
    }

    public boolean isLocked() {
        return lockedUntil != null && lockedUntil.isAfter(OffsetDateTime.now());
    }

    public Player player() {
        return new Player(id, email, role);
    }

    public Users.Profile profile() {
        return new Users.Profile(name, email, avatarFile == null ? null : "/api/profile/avatar?v=" + avatarVersion);
    }
}
