package gm.quiz.admin;

import gm.quiz.web.ApiException;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Set;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

/** What the wp-admin Users screen showed: players with XP, streak, hearts, attempts, status and last sign-in. ADMIN only. */
@RestController
@RequestMapping("/api/admin")
public class AdminController {

    public record PlayerRow(long id, String name, String email, String role, String status, Integer xp, Integer streak, Integer hearts,
            long attempts, String lastSignIn, String joined) {}

    public record AttemptRow(String date, String subject, String title, String mode, int score, int totalQuestions) {}

    private static final int PAGE = 50;
    private static final Map<String, String> SORTS = Map.of(
            "last_sign_in", "u.last_sign_in DESC NULLS LAST", "joined", "u.created_at DESC", "xp", "p.xp DESC NULLS LAST");

    private final JdbcClient db;

    AdminController(JdbcClient db) {
        this.db = db;
    }

    @GetMapping("/users")
    public List<PlayerRow> users(@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "joined") String sort) {
        String order = SORTS.getOrDefault(sort, SORTS.get("joined"));
        return db.sql("SELECT u.id, u.name, u.email, u.role, u.email_verified, p.xp, p.streak, p.hearts, "
                        + "(SELECT COUNT(*) FROM attempts a WHERE a.user_id = u.id), u.last_sign_in, u.created_at "
                        + "FROM users u LEFT JOIN progress p ON p.user_id = u.id ORDER BY " + order + ", u.id DESC LIMIT ? OFFSET ?")
                .params(PAGE, (Math.max(1, page) - 1) * PAGE)
                .query((rs, n) -> new PlayerRow(rs.getLong(1), rs.getString(2), rs.getString(3), rs.getString(4),
                        rs.getBoolean(5) ? "Active" : "Pending verification",
                        rs.getObject(6, Integer.class), rs.getObject(7, Integer.class), rs.getObject(8, Integer.class), rs.getLong(9),
                        iso(rs.getObject(10, OffsetDateTime.class)), iso(rs.getObject(11, OffsetDateTime.class))))
                .list();
    }

    @GetMapping("/users/{id}/attempts")
    public List<AttemptRow> attempts(@PathVariable long id) {
        return db.sql("SELECT created_at, subject, title, mode, score, total_questions FROM attempts WHERE user_id = ? "
                        + "ORDER BY created_at DESC, id DESC LIMIT 30")
                .param(id)
                .query((rs, n) -> new AttemptRow(iso(rs.getObject(1, OffsetDateTime.class)), rs.getString(2), rs.getString(3),
                        rs.getString(4), rs.getInt(5), rs.getInt(6)))
                .list();
    }

    /** Moves a player between the Free and Pro plans (or makes them staff). Takes effect at their next sign-in. */
    @PutMapping("/users/{id}/role")
    public Map<String, Object> role(@PathVariable long id, @RequestBody Map<String, String> body) {
        String role = body.get("role");
        if (!Set.of("FREE", "PRO", "ADMIN").contains(role)) throw ApiException.bad("quizgm_invalid_role", "Choose FREE, PRO or ADMIN.");
        if (db.sql("UPDATE users SET role = ? WHERE id = ?").params(role, id).update() == 0) {
            throw new ApiException(404, "quizgm_no_user", "That user could not be found.");
        }
        return Map.of("id", id, "role", role);
    }

    private static String iso(OffsetDateTime time) {
        return time == null ? null : time.withOffsetSameInstant(ZoneOffset.UTC).toString();
    }
}
