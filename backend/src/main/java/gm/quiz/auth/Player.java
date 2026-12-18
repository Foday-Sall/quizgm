package gm.quiz.auth;

import java.io.Serializable;
import org.springframework.security.core.AuthenticatedPrincipal;

/** The signed-in player kept in the session. getName() is the user id, so sessions can be found per user. */
public record Player(long id, String email, String role) implements AuthenticatedPrincipal, Serializable {

    @Override
    public String getName() {
        return Long.toString(id);
    }
}
