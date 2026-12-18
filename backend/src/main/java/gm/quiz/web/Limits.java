package gm.quiz.web;

import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Locale;
import java.util.Map;
import java.util.concurrent.ConcurrentHashMap;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Fixed-window request limits for visitors and signed-in players, held in memory per app instance. */
@Component
public class Limits {

    private record Window(int count, long endsAt) {}

    private final Map<String, Window> hits = new ConcurrentHashMap<>();

    public boolean perVisitor(HttpServletRequest request, String purpose, String identity, int limit, Duration window) {
        String who = identity == null ? "" : identity.toLowerCase(Locale.ROOT);
        return hit("v|" + purpose + "|" + who + "|" + request.getRemoteAddr(), limit, window);
    }

    public boolean perUser(long userId, String purpose, int limit, Duration window) {
        return hit("u|" + purpose + "|" + userId, limit, window);
    }

    public void requireUser(long userId, String purpose, int limit, Duration window, String message) {
        if (!perUser(userId, purpose, limit, window)) throw ApiException.throttled(message);
    }

    private boolean hit(String key, int limit, Duration window) {
        long now = System.currentTimeMillis();
        Window current = hits.compute(key, (k, old) -> old == null || old.endsAt() <= now
                ? new Window(1, now + window.toMillis())
                : new Window(old.count() + 1, old.endsAt()));
        return current.count() <= limit;
    }

    @Scheduled(fixedDelay = 60_000)
    void sweep() {
        long now = System.currentTimeMillis();
        hits.values().removeIf(w -> w.endsAt() <= now);
    }
}
