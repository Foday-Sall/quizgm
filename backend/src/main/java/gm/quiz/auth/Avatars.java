package gm.quiz.auth;

import gm.quiz.web.ApiException;
import java.awt.Color;
import java.awt.Graphics2D;
import java.awt.RenderingHints;
import java.awt.image.BufferedImage;
import java.io.IOException;
import java.io.InputStream;
import java.util.Locale;
import java.util.Set;
import javax.imageio.ImageIO;
import javax.imageio.ImageReader;

/** Reads an uploaded photo safely (size checked before decoding) and crops it to a square. */
final class Avatars {

    private static final Set<String> FORMATS = Set.of("jpeg", "jpg", "png", "webp");

    private Avatars() {}

    static BufferedImage read(InputStream in) {
        try (var stream = ImageIO.createImageInputStream(in)) {
            var readers = stream == null ? null : ImageIO.getImageReaders(stream);
            if (readers == null || !readers.hasNext()) throw badType();
            ImageReader reader = readers.next();
            try {
                if (!FORMATS.contains(reader.getFormatName().toLowerCase(Locale.ROOT))) throw badType();
                reader.setInput(stream, true, true);
                if (reader.getWidth(0) > 4096 || reader.getHeight(0) > 4096) {
                    throw ApiException.bad("quizgm_too_big", "Use a photo under 2 MB and 4096 pixels wide.");
                }
                return reader.read(0);
            } finally {
                reader.dispose();
            }
        } catch (IOException e) {
            throw ApiException.bad("quizgm_bad_type", "That photo could not be processed.");
        }
    }

    /** Centre crop, scaled to size x size (never up), flattened onto white for JPEG. */
    static BufferedImage square(BufferedImage source, int size) {
        int side = Math.min(source.getWidth(), source.getHeight());
        int x = (source.getWidth() - side) / 2, y = (source.getHeight() - side) / 2;
        int target = Math.min(size, side);
        var out = new BufferedImage(target, target, BufferedImage.TYPE_INT_RGB);
        Graphics2D g = out.createGraphics();
        g.setColor(Color.WHITE);
        g.fillRect(0, 0, target, target);
        g.setRenderingHint(RenderingHints.KEY_INTERPOLATION, RenderingHints.VALUE_INTERPOLATION_BICUBIC);
        g.drawImage(source, 0, 0, target, target, x, y, x + side, y + side, null);
        g.dispose();
        return out;
    }

    private static ApiException badType() {
        return ApiException.bad("quizgm_bad_type", "Choose a JPG, PNG or WebP photo.");
    }
}
