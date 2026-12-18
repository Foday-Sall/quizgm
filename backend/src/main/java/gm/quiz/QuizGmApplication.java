package gm.quiz;

import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.ConfigurationPropertiesScan;
import org.springframework.cache.annotation.EnableCaching;
import org.springframework.context.annotation.Bean;
import org.springframework.data.jpa.repository.config.EnableJpaRepositories;
import org.springframework.http.client.SimpleClientHttpRequestFactory;
import org.springframework.scheduling.annotation.EnableScheduling;
import org.springframework.web.client.RestClient;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableCaching
@EnableScheduling
// Each entity keeps its repository as a nested Repo interface.
@EnableJpaRepositories(considerNestedRepositories = true)
public class QuizGmApplication {

    public static void main(String[] args) {
        SpringApplication.run(QuizGmApplication.class, args);
    }

    /** Outbound calls (Google, Turnstile, Resend) fail fast so a slow provider cannot pile up requests. */
    @Bean
    RestClient restClient() {
        var factory = new SimpleClientHttpRequestFactory();
        factory.setConnectTimeout(Duration.ofSeconds(5));
        factory.setReadTimeout(Duration.ofSeconds(10));
        return RestClient.builder().requestFactory(factory).build();
    }
}
