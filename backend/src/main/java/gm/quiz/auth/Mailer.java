package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import java.util.List;
import java.util.Map;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.client.RestClient;
import org.springframework.web.client.RestClientException;

/** Plain-text email through Resend. Without a key, mail is only logged (codes too, if log-email-codes is on). */
@Component
public class Mailer {

    private static final Logger log = LoggerFactory.getLogger(Mailer.class);
    private static final String URL = "https://api.resend.com/emails";

    private final QuizGmProperties props;
    private final RestClient http;

    Mailer(QuizGmProperties props, RestClient http) {
        this.props = props;
        this.http = http;
    }

    public boolean send(String to, String subject, String text) {
        if (!props.resendReady()) {
            if (props.logEmailCodes()) log.warn("Resend is not set up; email to {}: {}", to, text);
            else log.warn("Resend is not set up; email to {} was not sent", to);
            return props.logEmailCodes();
        }
        try {
            http.post().uri(URL)
                    .header("Authorization", "Bearer " + props.resendApiKey())
                    .contentType(MediaType.APPLICATION_JSON)
                    .body(Map.of("from", props.mailFromName() + " <" + props.resendFrom() + ">",
                            "to", List.of(to), "subject", subject, "text", text))
                    .retrieve().toBodilessEntity();
            return true;
        } catch (RestClientException e) {
            log.warn("Resend failed: {}", e.getMessage());
            return false;
        }
    }
}
