package gm.quiz.quiz;

import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
import org.springframework.jdbc.core.simple.JdbcClient;
import org.springframework.stereotype.Component;

/** Loads answer keys for given question ids, only within the quiz the player says they are in. */
@Component
public class Questions {

    /** Where the questions came from: a past paper, or a subject (and optionally one topic). */
    public record Scope(String kind, long paperId, String subject, String topicId) {
        public static Scope of(String kind, Long paperId, String subject, String topicId) {
            return new Scope("paper".equals(kind) ? "paper" : "topic", paperId == null ? 0 : paperId, key(subject),
                    topicId == null ? "" : topicId.trim());
        }

        public boolean paper() {
            return "paper".equals(kind);
        }
    }

    public record Row(long id, List<Object> options, Integer answer, String explanation) {}

    private final JdbcClient db;
    private final ObjectMapper json;

    Questions(JdbcClient db, ObjectMapper json) {
        this.db = db;
        this.json = json;
    }

    /** Like WordPress's sanitize_key: lower-case letters, digits, dashes and underscores. */
    public static String key(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_-]", "");
    }

    public Map<Long, Row> find(Scope scope, Collection<Long> ids) {
        var rows = new HashMap<Long, Row>();
        if (ids.isEmpty()) return rows;
        var sql = scope.paper()
                ? db.sql("SELECT id, options::text, answer, explanation FROM paper_questions WHERE paper_id = :paper AND id IN (:ids)")
                        .param("paper", scope.paperId())
                : db.sql("SELECT q.id, q.options::text, q.answer, q.explanation FROM questions q JOIN quizzes z ON z.id = q.quiz_id"
                        + " WHERE z.subject = :subject" + (scope.topicId().isEmpty() ? "" : " AND z.topic_id = :topic") + " AND q.id IN (:ids)")
                        .param("subject", scope.subject()).param("topic", scope.topicId());
        sql.param("ids", ids).query(rs -> {
            int answer = rs.getInt(3);
            // wasNull() reports on the last column read, so check it before reading another.
            Integer key = rs.wasNull() ? null : answer;
            rows.put(rs.getLong(1), new Row(rs.getLong(1), options(rs.getString(2)), key, rs.getString(4)));
        });
        return rows;
    }

    public List<Object> options(String text) {
        try {
            return text == null ? List.of() : json.readValue(text, json.getTypeFactory().constructCollectionType(List.class, Object.class));
        } catch (JsonProcessingException e) {
            return List.of();
        }
    }
}
