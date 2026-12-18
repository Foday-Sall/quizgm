package gm.quiz.quiz;

import java.util.Collection;
import java.util.HashMap;
import java.util.List;
import java.util.Locale;
import java.util.Map;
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

    private final Question.Repo questions;
    private final PaperQuestion.Repo paperQuestions;

    Questions(Question.Repo questions, PaperQuestion.Repo paperQuestions) {
        this.questions = questions;
        this.paperQuestions = paperQuestions;
    }

    /** Like WordPress's sanitize_key: lower-case letters, digits, dashes and underscores. */
    public static String key(String value) {
        return value == null ? "" : value.toLowerCase(Locale.ROOT).replaceAll("[^a-z0-9_-]", "");
    }

    public Map<Long, Row> find(Scope scope, Collection<Long> ids) {
        var rows = new HashMap<Long, Row>();
        if (ids.isEmpty()) return rows;
        if (scope.paper()) {
            paperQuestions.findByPaperIdAndIdIn(scope.paperId(), ids)
                    .forEach(q -> rows.put(q.id, new Row(q.id, options(q.options), q.answer, q.explanation)));
        } else {
            questions.findInScope(scope.subject(), scope.topicId(), ids)
                    .forEach(q -> rows.put(q.id, new Row(q.id, options(q.options), q.answer, q.explanation)));
        }
        return rows;
    }

    static List<Object> options(List<Object> options) {
        return options == null ? List.of() : options;
    }
}
