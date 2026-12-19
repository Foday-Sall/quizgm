package gm.quiz.quiz;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import java.nio.charset.StandardCharsets;
import java.util.List;
import org.junit.jupiter.api.Test;

class PaperLockTest {

    @Test
    void bundledPapersMatchTheLockedManifest() throws Exception {
        var scripts = PaperLock.load();
        assertEquals(190, scripts.size());
        assertEquals(165, scripts.stream().map(PaperLock.Script::sourceKey).distinct().count());
        assertTrue(scripts.stream().allMatch(s -> PaperLock.statements(s.sql()).size() == (s.sql().contains("-- part ") ? 1 : 3)));
    }

    @Test
    void oneChangedLetterIsRefused() throws Exception {
        var files = PaperLock.bundled();
        String name = files.firstKey();
        files.put(name, new String(files.get(name), StandardCharsets.UTF_8).replace("The", "Tha").getBytes(StandardCharsets.UTF_8));
        assertTrue(assertThrows(IllegalStateException.class, () -> PaperLock.verify(PaperLock.bundledManifest(), files)).getMessage().contains(name));
    }

    @Test
    void anAddedOrRemovedPaperIsRefused() throws Exception {
        var added = PaperLock.bundled();
        added.put("maths/1999.sql", new byte[] {1});
        assertThrows(IllegalStateException.class, () -> PaperLock.verify(PaperLock.bundledManifest(), added));
        var removed = PaperLock.bundled();
        removed.remove(removed.firstKey());
        assertThrows(IllegalStateException.class, () -> PaperLock.verify(PaperLock.bundledManifest(), removed));
    }

    @Test
    void aChangedManifestIsRefused() throws Exception {
        byte[] manifest = PaperLock.bundledManifest();
        manifest[0] = (byte) (manifest[0] == '0' ? '1' : '0');
        assertThrows(IllegalStateException.class, () -> PaperLock.verify(manifest, PaperLock.bundled()));
    }

    @Test
    void statementsSplitOutsideQuotesOnly() {
        assertEquals(List.of("A 'x;y' B", "C"), PaperLock.statements("-- note\nA 'x;y' B;\n-- more\nC;\n"));
    }
}
