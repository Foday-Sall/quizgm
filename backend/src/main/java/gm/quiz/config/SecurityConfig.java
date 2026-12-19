package gm.quiz.config;

import gm.quiz.web.ErrorHandler;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.security.config.annotation.web.builders.HttpSecurity;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.crypto.password.Pbkdf2PasswordEncoder;
import org.springframework.security.web.SecurityFilterChain;
import org.springframework.security.web.csrf.CsrfException;
import org.springframework.security.web.csrf.CsrfFilter;
import org.springframework.security.web.csrf.CsrfTokenRepository;
import org.springframework.security.web.csrf.CsrfTokenRequestAttributeHandler;
import org.springframework.security.web.csrf.HttpSessionCsrfTokenRepository;
import org.springframework.security.web.header.writers.ReferrerPolicyHeaderWriter.ReferrerPolicy;

/**
 * Session-cookie sign-in (stored in Postgres by Spring Session) plus a per-session CSRF token.
 * The token travels exactly like the old WordPress nonce: handed out by /api/session, sent back as
 * X-WP-Nonce and refreshed in the X-Quizgm-Nonce response header, so the frontend is unchanged.
 */
@Configuration
public class SecurityConfig {

    public static final String NONCE_HEADER = "X-Quizgm-Nonce";

    private static final String[] PUBLIC_API = {
        "/api/login", "/api/register", "/api/verify-email", "/api/resend-verification",
        "/api/forgot-password", "/api/reset-password", "/api/nonce", "/api/session", "/api/google/**"
    };

    @Bean
    CsrfTokenRepository csrfTokenRepository() {
        var repository = new HttpSessionCsrfTokenRepository();
        repository.setHeaderName("X-WP-Nonce");
        return repository;
    }

    /** PBKDF2 has no 72-byte limit, so the app's 200-character passwords hash in full. */
    @Bean
    PasswordEncoder passwordEncoder() {
        return Pbkdf2PasswordEncoder.defaultsForSpringSecurity_v5_8();
    }

    @Bean
    SecurityFilterChain filterChain(HttpSecurity http, CsrfTokenRepository csrf) throws Exception {
        http.csrf(c -> c.csrfTokenRepository(csrf).csrfTokenRequestHandler(new CsrfTokenRequestAttributeHandler()))
                .authorizeHttpRequests(a -> a
                        .requestMatchers(PUBLIC_API).permitAll()
                        .requestMatchers("/api/admin/**").hasRole("ADMIN")
                        .requestMatchers("/api/ai/**").hasAnyRole("PRO", "ADMIN")
                        .requestMatchers("/api/**").authenticated()
                        .anyRequest().permitAll())
                .exceptionHandling(e -> e
                        .authenticationEntryPoint((request, response, ex) ->
                                ErrorHandler.write(response, 401, "rest_not_logged_in", "You are not currently logged in."))
                        .accessDeniedHandler((request, response, ex) -> ErrorHandler.write(response, 403, "rest_forbidden",
                                ex instanceof CsrfException ? "Cookie check failed." : "Sorry, you are not allowed to do that.")))
                .headers(h -> h
                        .cacheControl(c -> c.disable())
                        .frameOptions(f -> f.sameOrigin())
                        .referrerPolicy(r -> r.policy(ReferrerPolicy.STRICT_ORIGIN_WHEN_CROSS_ORIGIN)))
                .formLogin(f -> f.disable())
                .httpBasic(b -> b.disable())
                .logout(l -> l.disable())
                .requestCache(r -> r.disable())
                .addFilterAfter(new NonceFilter(), CsrfFilter.class);
        return http.build();
    }
}
