package gm.quiz.auth;

import gm.quiz.config.SecurityConfig;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.util.List;
import java.util.Map;
import jakarta.persistence.EntityManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.context.SecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

/** Starts and ends cookie sessions; every sign-in path (password, email code, Google) goes through here. */
@Service
public class Sessions {

    private final SecurityContextRepository contexts = new HttpSessionSecurityContextRepository();
    private final CsrfTokenRepository csrf;
    private final Users users;
    private final EntityManager em;

    Sessions(CsrfTokenRepository csrf, Users users, EntityManager em) {
        this.csrf = csrf;
        this.users = users;
        this.em = em;
    }

    /** New session id (no fixation), the player in the session, and a fresh nonce for it. */
    public Map<String, Object> signIn(User user, HttpServletRequest request, HttpServletResponse response) {
        request.getSession(true);
        request.changeSessionId();
        var auth = UsernamePasswordAuthenticationToken.authenticated(
                user.player(), null, List.of(new SimpleGrantedAuthority("ROLE_" + user.role())));
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        contexts.saveContext(context, request, response);
        users.signedIn(user.id());
        return Map.of("user", user.profile(), "nonce", freshNonce(request, response));
    }

    public Map<String, Object> signOut(HttpServletRequest request, HttpServletResponse response) {
        var session = request.getSession(false);
        if (session != null) session.invalidate();
        SecurityContextHolder.clearContext();
        request.getSession(true);
        return Map.of("nonce", freshNonce(request, response));
    }

    public String freshNonce(HttpServletRequest request, HttpServletResponse response) {
        CsrfToken token = csrf.generateToken(request);
        csrf.saveToken(token, request, response);
        response.setHeader(SecurityConfig.NONCE_HEADER, token.getToken());
        return token.getToken();
    }

    /** Signs the user out everywhere, e.g. after a password change. */
    @Transactional
    public void endAll(long userId) {
        // Spring Session owns this table, so it has no entity.
        em.createNativeQuery("DELETE FROM spring_session WHERE principal_name = ?1").setParameter(1, Long.toString(userId)).executeUpdate();
    }
}
