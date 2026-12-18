package gm.quiz.auth;

import gm.quiz.config.QuizGmProperties;
import gm.quiz.web.ApiException;
import gm.quiz.web.Limits;
import java.io.IOException;
import java.io.UncheckedIOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.security.SecureRandom;
import java.time.Duration;
import java.time.Instant;
import java.util.HexFormat;
import java.util.Map;
import javax.imageio.ImageIO;
import org.springframework.core.io.FileSystemResource;
import org.springframework.core.io.Resource;
import org.springframework.http.CacheControl;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.multipart.MultipartFile;

/** The player's profile photo, stored outside the web root and served only to its owner. */
@RestController
@RequestMapping("/api")
public class ProfileController {

    private static final String FILE_NAME = "avatar-\\d+-[a-f0-9]{32}\\.jpg";

    private final Users users;
    private final Limits limits;
    private final Path folder;
    private final SecureRandom random = new SecureRandom();

    ProfileController(Users users, Limits limits, QuizGmProperties props) {
        this.users = users;
        this.limits = limits;
        this.folder = Path.of(props.avatarDir());
    }

    @GetMapping("/profile/avatar")
    public ResponseEntity<Resource> show(@AuthenticationPrincipal Player player) {
        Path file = users.byId(player.id()).map(Users.User::avatarFile).map(this::pathOf)
                .filter(Files::isRegularFile)
                .orElseThrow(() -> new ApiException(404, "quizgm_no_avatar", "No profile photo."));
        return ResponseEntity.ok().contentType(MediaType.IMAGE_JPEG)
                .cacheControl(CacheControl.maxAge(Duration.ofDays(1)).cachePrivate())
                .header("X-Content-Type-Options", "nosniff")
                .body(new FileSystemResource(file));
    }

    @PostMapping("/profile/avatar")
    public Map<String, Object> upload(@AuthenticationPrincipal Player player, @RequestParam(value = "avatar", required = false) MultipartFile file)
            throws IOException {
        limits.requireUser(player.id(), "avatar", 5, Duration.ofDays(1), "Too many photo uploads. Try again tomorrow.");
        if (file == null || file.isEmpty()) throw ApiException.bad("quizgm_no_file", "Choose a photo to upload.");
        var square = Avatars.square(Avatars.read(file.getInputStream()), 512);
        byte[] id = new byte[16];
        random.nextBytes(id);
        String name = "avatar-" + player.id() + "-" + HexFormat.of().formatHex(id) + ".jpg";
        Files.createDirectories(folder);
        ImageIO.write(square, "jpg", folder.resolve(name).toFile());
        String previous = users.byId(player.id()).map(Users.User::avatarFile).orElse(null);
        users.setAvatar(player.id(), name, Instant.now().getEpochSecond());
        remove(previous);
        return profile(player);
    }

    @DeleteMapping("/profile/avatar")
    public Map<String, Object> delete(@AuthenticationPrincipal Player player) {
        remove(users.byId(player.id()).map(Users.User::avatarFile).orElse(null));
        users.setAvatar(player.id(), null, null);
        return profile(player);
    }

    @GetMapping("/ai/hint")
    public Map<String, Object> aiHint() {
        return Map.of("message", "AI hints are coming to Quiz Gm soon.");
    }

    private Map<String, Object> profile(Player player) {
        return Map.of("user", users.byId(player.id()).orElseThrow().profile());
    }

    private Path pathOf(String name) {
        return name.matches(FILE_NAME) ? folder.resolve(name) : null;
    }

    private void remove(String name) {
        Path path = name == null ? null : pathOf(name);
        if (path == null) return;
        try {
            Files.deleteIfExists(path);
        } catch (IOException e) {
            throw new UncheckedIOException(e);
        }
    }
}
