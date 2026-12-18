import type { Silhouette } from './types';

/** Rasterises a shape once and finds its edge; cached so a resize to a known size is free. */
const silCache = new Map<string, Silhouette>();
export function getSilhouette(key: string, w: number, h: number, draw: (c: CanvasRenderingContext2D) => void): Silhouette {
    const hit = silCache.get(key);
    if (hit) return hit;
    const cv = document.createElement('canvas');
    cv.width = Math.max(1, w);
    cv.height = Math.max(1, h);
    const ctx = cv.getContext('2d', { willReadFrequently: true })!;
    ctx.fillStyle = '#000';
    draw(ctx);
    const mask = ctx.getImageData(0, 0, cv.width, cv.height).data;
    const W = cv.width,
        H = cv.height;
    const at = (x: number, y: number) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : mask[(y * w + x) * 4 + 3]);
    const outside = new Uint8Array(W * H);
    const stack: number[] = [];
    const pushIf = (i: number) => {
        if (i >= 0 && i < W * H && !outside[i] && mask[i * 4 + 3] <= 8) {
            outside[i] = 1;
            stack.push(i);
        }
    };
    for (let x = 0; x < W; x++) {
        pushIf(x);
        pushIf((H - 1) * W + x);
    }
    for (let y = 0; y < H; y++) {
        pushIf(y * W);
        pushIf(y * W + W - 1);
    }
    while (stack.length) {
        const i = stack.pop()!;
        const x = i % W;
        if (x > 0) pushIf(i - 1);
        if (x < W - 1) pushIf(i + 1);
        pushIf(i - W);
        pushIf(i + W);
    }
    const isOutside = (x: number, y: number) => (x < 0 || y < 0 || x >= W || y >= H ? true : outside[y * W + x] === 1);
    const peri: { x: number; y: number; nx: number; ny: number; hole: boolean }[] = [];
    let insideCount = 0;
    for (let y = 0; y < h; y++) {
        for (let x = 0; x < w; x++) {
            if (at(x, y) <= 8) continue;
            insideCount++;
            const l = at(x - 1, y) > 8,
                r = at(x + 1, y) > 8,
                u = at(x, y - 1) > 8,
                dn = at(x, y + 1) > 8;
            if (l && r && u && dn) continue;
            const nx = (l ? 0 : -1) + (r ? 0 : 1);
            const ny = (u ? 0 : -1) + (dn ? 0 : 1);
            if (!nx && !ny) continue;
            const m = Math.hypot(nx, ny);
            const hole = !isOutside(Math.round(x + (nx / m) * 2), Math.round(y + (ny / m) * 2));
            peri.push({ x, y, nx: nx / m, ny: ny / m, hole });
        }
    }
    const solidCv = document.createElement('canvas');
    solidCv.width = W;
    solidCv.height = H;
    const sctx = solidCv.getContext('2d')!;
    const solidImg = sctx.createImageData(W, H);
    const sd = solidImg.data;
    for (let i = 0; i < W * H; i++) {
        if (!outside[i]) {
            sd[i * 4] = sd[i * 4 + 1] = sd[i * 4 + 2] = 0;
            sd[i * 4 + 3] = 255;
        }
    }
    sctx.putImageData(solidImg, 0, 0);
    if (silCache.size > 8) {
        const oldest = silCache.keys().next().value;
        if (oldest !== void 0) silCache.delete(oldest);
    }
    const sil = { mask, stencil: cv, solidStencil: solidCv, peri, insideCount };
    silCache.set(key, sil);
    return sil;
}
