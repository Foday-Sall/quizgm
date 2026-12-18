package gm.quiz.admin;

import gm.quiz.auth.Users;
import gm.quiz.web.ApiException;
import jakarta.persistence.EntityManager;
import java.time.OffsetDateTime;
import java.time.ZoneOffset;
import java.util.List;
import java.util.Map;
import java.util.Set;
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
            "last_sign_in", "u.lastSignIn desc nulls last", "joined", "u.createdAt desc", "xp", "p.xp desc nulls last");

    private final EntityManager em;
    private final Users users;

    AdminController(EntityManager em, Users users) {
        this.em = em;
        this.users = users;
    }

    @GetMapping("/users")
    public List<PlayerRow> users(@RequestParam(defaultValue = "1") int page, @RequestParam(defaultValue = "joined") String sort) {
        String order = SORTS.getOrDefault(sort, SORTS.get("joined"));
        return em.createQuery("select u.id, u.name, u.email, u.role, u.emailVerified, p.xp, p.streak, p.hearts, "
                        + "(select count(a) from Attempt a where a.userId = u.id), u.lastSignIn, u.createdAt "
                        + "from User u left join PlayerProgress p on p.userId = u.id order by " + order + ", u.id desc", Object[].class)
                .setFirstResult((Math.max(1, page) - 1) * PAGE).setMaxResults(PAGE)
                .getResultList().stream()
                .map(r -> new PlayerRow((Long) r[0], (String) r[1], (String) r[2], (String) r[3],
                        Boolean.TRUE.equals(r[4]) ? "Active" : "Pending verification", (Integer) r[5], (Integer) r[6], (Integer) r[7],
                        (Long) r[8], iso((OffsetDateTime) r[9]), iso((OffsetDateTime) r[10])))
                .toList();
    }

    @GetMapping("/users/{id}/attempts")
    public List<AttemptRow> attempts(@PathVariable long id) {
        return em.createQuery("select a.createdAt, a.subject, a.title, a.mode, a.score, a.totalQuestions from Attempt a "
                        + "where a.userId = :id order by a.createdAt desc, a.id desc", Object[].class)
                .setParameter("id", id).setMaxResults(30).getResultList().stream()
                .map(a -> new AttemptRow(iso((OffsetDateTime) a[0]), (String) a[1], (String) a[2], (String) a[3], (int) a[4], (int) a[5]))
                .toList();
    }

    /** Moves a player between the Free and Pro plans (or makes them staff). Takes effect at their next sign-in. */
    @PutMapping("/users/{id}/role")
    public Map<String, Object> role(@PathVariable long id, @RequestBody Map<String, String> body) {
        String role = body.get("role");
        if (!Set.of("FREE", "PRO", "ADMIN").contains(role)) throw ApiException.bad("quizgm_invalid_role", "Choose FREE, PRO or ADMIN.");
        if (users.setRole(id, role) == 0) throw new ApiException(404, "quizgm_no_user", "That user could not be found.");
        return Map.of("id", id, "role", role);
    }

    private static String iso(OffsetDateTime time) {
        return time == null ? null : time.withOffsetSameInstant(ZoneOffset.UTC).toString();
    }
}
