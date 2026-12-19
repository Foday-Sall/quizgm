package gm.quiz.quiz;

import static java.nio.charset.StandardCharsets.UTF_8;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HexFormat;
import java.util.List;
import java.util.SortedMap;
import java.util.TreeMap;
import org.springframework.core.io.Resource;
import org.springframework.core.io.support.PathMatchingResourcePatternResolver;

/** The bundled WASSCE papers are locked: the app refuses to start if any file differs from its recorded SHA-256. */
final class PaperLock {

    /** Hash of seed/wassce/MANIFEST.sha256. Changing a paper means changing this line on purpose, in a visible commit. */
    static final String MANIFEST_SHA256 = "57355547684b3675450a4ff3d8a4e5a11f0acc6a2e181a2f261c5d74103b7245";

    record Script(String name, String hash, String sql) {
        String sourceKey() {
            String[] parts = name.replaceAll("(-\\d+)?\\.sql$", "").split("/");
            return "wassce:" + parts[0] + ":" + parts[1];
        }
    }

    private static final PathMatchingResourcePatternResolver RESOURCES = new PathMatchingResourcePatternResolver();

    private PaperLock() {}

    static SortedMap<String, byte[]> bundled() throws IOException {
        var files = new TreeMap<String, byte[]>();
        for (Resource file : RESOURCES.getResources("classpath*:seed/wassce/*/*.sql")) {
            String url = file.getURL().toString();
            files.put(url.substring(url.lastIndexOf("seed/wassce/") + "seed/wassce/".length()), file.getContentAsByteArray());
        }
        return files;
    }

    static byte[] bundledManifest() throws IOException {
        return RESOURCES.getResource("classpath:seed/wassce/MANIFEST.sha256").getContentAsByteArray();
    }

    static List<Script> load() throws IOException {
        return verify(bundledManifest(), bundled());
    }

    static List<Script> verify(byte[] manifest, SortedMap<String, byte[]> files) {
        if (!sha256(manifest).equals(MANIFEST_SHA256)) throw refused("the manifest was changed");
        var expected = new TreeMap<String, String>();
        new String(manifest, UTF_8).lines().filter(line -> !line.isBlank()).forEach(line -> expected.put(line.substring(66), line.substring(0, 64)));
        if (!expected.keySet().equals(files.keySet())) throw refused("paper files were added or removed");
        var scripts = new ArrayList<Script>();
        files.forEach((name, bytes) -> {
            String hash = sha256(bytes);
            if (!hash.equals(expected.get(name))) throw refused(name + " was changed");
            scripts.add(new Script(name, hash, new String(bytes, UTF_8)));
        });
        return scripts;
    }

    /** Splits on semicolons outside quotes and drops "--" comment lines; the paper files use no other syntax. */
    static List<String> statements(String sql) {
        var statements = new ArrayList<String>();
        var current = new StringBuilder();
        boolean quoted = false;
        for (int i = 0; i < sql.length(); i++) {
            char c = sql.charAt(i);
            if (!quoted && sql.startsWith("--", i)) {
                int end = sql.indexOf('\n', i);
                if (end < 0) break;
                i = end;
                continue;
            }
            if (c == '\'') quoted = !quoted;
            if (c == ';' && !quoted) {
                if (!current.toString().isBlank()) statements.add(current.toString().strip());
                current.setLength(0);
            } else {
                current.append(c);
            }
        }
        if (!current.toString().isBlank()) statements.add(current.toString().strip());
        return statements;
    }

    private static IllegalStateException refused(String why) {
        return new IllegalStateException("The WASSCE papers are locked and " + why + ". Restore the original files.");
    }

    private static String sha256(byte[] bytes) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(bytes));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }
}
