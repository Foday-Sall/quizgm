package gm.quiz.web;

/** An error with the status, code and message the frontend shows, in the old WordPress shape. */
public class ApiException extends RuntimeException {

    private final int status;
    private final String code;

    public ApiException(int status, String code, String message) {
        super(message, null, false, false);
        this.status = status;
        this.code = code;
    }

    public static ApiException bad(String code, String message) {
        return new ApiException(400, code, message);
    }

    public static ApiException throttled(String message) {
        return new ApiException(429, "quizgm_throttled", message);
    }

    public int status() {
        return status;
    }

    public String code() {
        return code;
    }
}
