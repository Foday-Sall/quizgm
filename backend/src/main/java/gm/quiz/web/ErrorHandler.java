package gm.quiz.web;

import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.Map;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.MissingServletRequestParameterException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.multipart.MaxUploadSizeExceededException;
import org.springframework.web.multipart.support.MissingServletRequestPartException;

/** Errors as {code, message, data: {status}}, which is what the frontend reads. */
@RestControllerAdvice
public class ErrorHandler {

    @ExceptionHandler(ApiException.class)
    ResponseEntity<Map<String, Object>> api(ApiException e) {
        return body(e.status(), e.code(), e.getMessage());
    }

    @ExceptionHandler({
        HttpMessageNotReadableException.class, MethodArgumentTypeMismatchException.class,
        MissingServletRequestParameterException.class, MissingServletRequestPartException.class
    })
    ResponseEntity<Map<String, Object>> badInput(Exception e) {
        return body(400, "rest_invalid_param", "Some of the details sent were not valid.");
    }

    /** Bean Validation failures: the constraint's own message is the sentence the form shows. */
    @ExceptionHandler(MethodArgumentNotValidException.class)
    ResponseEntity<Map<String, Object>> invalid(MethodArgumentNotValidException e) {
        String message = e.getBindingResult().getAllErrors().stream().findFirst()
                .map(error -> error.getDefaultMessage()).orElse("Some of the details sent were not valid.");
        return body(400, "rest_invalid_param", message);
    }

    @ExceptionHandler(MaxUploadSizeExceededException.class)
    ResponseEntity<Map<String, Object>> tooBig(Exception e) {
        return body(400, "quizgm_too_big", "Use a photo under 2 MB and 4096 pixels wide.");
    }

    public static ResponseEntity<Map<String, Object>> body(int status, String code, String message) {
        return ResponseEntity.status(status).body(Map.of("code", code, "message", message, "data", Map.of("status", status)));
    }

    /** For the security filters, which answer before any controller runs. Messages are fixed text, so no escaping. */
    public static void write(HttpServletResponse response, int status, String code, String message) throws IOException {
        response.setStatus(status);
        response.setContentType("application/json");
        response.getWriter().write("{\"code\":\"%s\",\"message\":\"%s\",\"data\":{\"status\":%d}}".formatted(code, message, status));
    }
}
