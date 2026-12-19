package gm.quiz.web;

import io.github.bucket4j.BucketConfiguration;
import io.github.bucket4j.distributed.ExpirationAfterWriteStrategy;
import io.github.bucket4j.distributed.jdbc.PrimaryKeyMapper;
import io.github.bucket4j.postgresql.Bucket4jPostgreSQL;
import io.github.bucket4j.postgresql.PostgreSQLSelectForUpdateBasedProxyManager;
import jakarta.servlet.http.HttpServletRequest;
import java.time.Duration;
import java.util.Locale;
import javax.sql.DataSource;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Component;

/** Request limits for visitors and signed-in players, kept in Postgres by Bucket4j so every app instance shares them. */
@Component
public class Limits {

    private final PostgreSQLSelectForUpdateBasedProxyManager<String> buckets;

    Limits(DataSource dataSource) {
        this.buckets = Bucket4jPostgreSQL.selectForUpdateBasedBuilder(dataSource)
                .primaryKeyMapper(PrimaryKeyMapper.STRING)
                .expirationAfterWrite(ExpirationAfterWriteStrategy.basedOnTimeForRefillingBucketUpToMax(Duration.ofMinutes(1)))
                .build();
    }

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

    /** `limit` requests per `window`, all given back together when the window ends. */
    private boolean hit(String key, int limit, Duration window) {
        var config = BucketConfiguration.builder().addLimit(l -> l.capacity(limit).refillIntervally(limit, window)).build();
        return buckets.builder().build(key, () -> config).tryConsume(1);
    }

    @Scheduled(fixedDelay = 600_000)
    void removeExpired() {
        while (buckets.removeExpired(1_000) >= 1_000) {
            // keep going while there may be more
        }
    }
}
