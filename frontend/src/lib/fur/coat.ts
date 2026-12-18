import { hsl, toHsl } from './color';
import { CELL, N0, N1, N2, NBUCKETS, STRIDE } from './constants';
import { mulberry32 } from './random';
import { shapePath } from './shapes';
import { getSilhouette } from './silhouette';
import type { Bucket, Coat, CoatOptions } from './types';

/** Places every strand once, grouped by colour so painting needs one stroke per colour. */
export function buildCoat(w: number, h: number, opts: CoatOptions, prev?: Coat | null): Coat {
    const rng = mulberry32(opts.seed);
    const [bh, bs, bl] = toHsl(opts.color);
    const d = shapePath(opts.shape, w, h);
    const sil = getSilhouette(`s|${d}|${w}x${h}`, w, h, (c) => c.fill(new Path2D(d)));
    const mask = sil.mask;
    const inside = (x: number, y: number) => {
        const xi = x | 0,
            yi = y | 0;
        return xi >= 0 && yi >= 0 && xi < w && yi < h && mask[(yi * w + xi) * 4 + 3] > 8;
    };
    const minDim = Math.min(w, h);
    const baseLen = Math.max(4, Math.min(22, minDim * 0.06)) * opts.fluff;
    const bleed = Math.ceil(baseLen * 1.6) + 4;
    const messC = Math.max(0, Math.min(1, opts.mess));
    const headroom = Math.max(6, 94 - bl);
    const cowX = w * (0.46 + rng() * 0.08);
    const cowY = h * 0.28;
    const f1 = 0.035 + rng() * 0.02;
    const f2 = 0.03 + rng() * 0.02;
    const p1 = rng() * Math.PI * 2;
    const p2 = rng() * Math.PI * 2;
    const restAngle = (x: number, y: number) => {
        const fromCow = Math.atan2(y - cowY, x - cowX);
        const clump = (Math.sin(x * f1 + p1) + Math.cos(y * f2 + p2)) * 0.3;
        const dn = Math.PI / 2;
        let a = fromCow + (((dn - fromCow + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.5;
        a += clump * (0.5 + messC) + (rng() - 0.5) * (0.3 + messC * 1.6);
        return a;
    };
    const blots: { x: number; y: number; r: number; c: string }[] = [];
    const blotCount = Math.round(sil.insideCount / 1800);
    let blotTries = blotCount * 6;
    while (blots.length < blotCount && blotTries-- > 0) {
        const x = rng() * w,
            y = rng() * h;
        if (!inside(x, y)) continue;
        const dark = rng() < 0.68;
        blots.push({
            x,
            y,
            r: baseLen * (1.3 + rng() * 1.6),
            c: dark ? hsl(bh + (rng() - 0.5) * 4, bs + 8, bl - 18 - rng() * 8, 0.16) : hsl(bh, bs * 0.9, bl + headroom * 0.2, 0.11),
        });
    }
    const interior = Math.min(2e4, Math.round(sil.insideCount * 0.16 * opts.density));
    const densityClamped = Math.max(0.5, Math.min(1.5, opts.density));
    const stride = 1.4 / densityClamped;
    const edgeMax = Math.ceil(sil.peri.length / (stride * 0.7)) + 4;
    const cap = interior + edgeMax;
    let S: Float32Array;
    let order: Int32Array;
    if (prev && prev.S.length >= cap * STRIDE) {
        S = prev.S;
        order = prev.order.length >= cap ? prev.order : new Int32Array(cap);
    } else {
        S = new Float32Array(cap * STRIDE);
        order = new Int32Array(cap);
    }
    const bucketOf = new Uint8Array(cap);
    const palC: string[] = [],
        palTip: string[] = [],
        palW: number[] = [];
    for (let v = 0; v < N0; v++) {
        palC.push(hsl(bh + (rng() - 0.5) * 5, bs + 6, bl - 12 - rng() * 9, 0.6));
        palTip.push('');
        palW.push(1.5 + rng() * 1.1);
    }
    for (let v = 0; v < N1; v++) {
        const jh = bh + (rng() - 0.5) * 5,
            js = bs + (rng() - 0.5) * 8,
            l = bl - 5 + rng() * 8;
        palC.push(hsl(jh, js, l, 0.8));
        palTip.push(hsl(jh, js * 0.92, l + headroom * (0.12 + rng() * 0.1), 0.8));
        palW.push(0.8 + rng() * 0.6);
    }
    for (let v = 0; v < N2; v++) {
        palC.push(hsl(bh + (rng() - 0.5) * 5, (bs + (rng() - 0.5) * 8) * 0.85, bl + headroom * (0.25 + rng() * 0.12), 0.55));
        palTip.push('');
        palW.push(0.6 + rng() * 0.5);
    }
    let count = 0;
    const place = (x: number, y: number, a: number, edge: boolean, lenMul = 1) => {
        const roll = rng();
        const layer = roll < 0.4 ? 0 : roll < 0.92 ? 1 : 2;
        let len = baseLen * (0.7 + rng() * 0.6) * (edge ? 0.9 : 1) * (layer === 0 ? 0.8 : 1) * lenMul;
        if (!edge) {
            const dx = Math.cos(a),
                dy = Math.sin(a);
            let guard = 0;
            while (len > baseLen * 0.3 && !inside(x + dx * len, y + dy * len) && guard++ < 6) len *= 0.78;
        }
        const o = count * STRIDE;
        S[o] = x;
        S[o + 1] = y;
        S[o + 2] = a;
        S[o + 3] = len;
        S[o + 4] = (rng() - 0.5) * len * (0.7 + messC * 0.7);
        S[o + 5] = 0;
        S[o + 6] = 0;
        bucketOf[count] = layer === 0 ? (rng() * N0) | 0 : layer === 1 ? N0 + ((rng() * N1) | 0) : N0 + N1 + ((rng() * N2) | 0);
        count++;
    };
    const coverage = Math.max(0.05, sil.insideCount / (w * h));
    let attempts = Math.ceil((interior / coverage) * 1.6);
    let placed = 0;
    while (placed < interior && attempts-- > 0) {
        const x = rng() * w,
            y = rng() * h;
        if (inside(x, y)) {
            place(x, y, restAngle(x, y), false);
            placed++;
        }
    }
    const fringePad = !!opts.padColor;
    for (let fi = rng() * stride; fi < sil.peri.length && count < cap; fi += stride * (0.7 + rng() * 0.6)) {
        const p = sil.peri[fi | 0];
        const padRim = fringePad && p.hole;
        if (padRim && rng() > 0.32) continue;
        const out = Math.atan2(p.ny, p.nx);
        const dn = Math.PI / 2;
        let a = out + (((dn - out + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * 0.25;
        a += (rng() - 0.5) * (0.35 + messC * (padRim ? 1.6 : 1.1));
        place(p.x, p.y, a, true, padRim ? 0.5 : 1);
    }
    const bucketCount = new Int32Array(NBUCKETS);
    for (let i = 0; i < count; i++) bucketCount[bucketOf[i]]++;
    const bucketStart = new Int32Array(NBUCKETS);
    let acc = 0;
    for (let b = 0; b < NBUCKETS; b++) {
        bucketStart[b] = acc;
        acc += bucketCount[b];
    }
    const cursor = bucketStart.slice();
    for (let i = 0; i < count; i++) order[cursor[bucketOf[i]]++] = i;
    const buckets: Bucket[] = [];
    for (let v = 0; v < N0; v++)
        if (bucketCount[v])
            buckets.push({ c: palC[v], w: palW[v], tip: false, under: true, start: bucketStart[v], end: bucketStart[v] + bucketCount[v] });
    for (let v = N0; v < N0 + N1; v++)
        if (bucketCount[v])
            buckets.push({ c: palC[v], w: palW[v], tip: false, under: false, start: bucketStart[v], end: bucketStart[v] + bucketCount[v] });
    for (let v = N0; v < N0 + N1; v++)
        if (bucketCount[v])
            buckets.push({
                c: palTip[v],
                w: palW[v] * 0.8,
                tip: true,
                under: false,
                start: bucketStart[v],
                end: bucketStart[v] + bucketCount[v],
            });
    for (let v = N0 + N1; v < NBUCKETS; v++)
        if (bucketCount[v])
            buckets.push({ c: palC[v], w: palW[v], tip: false, under: false, start: bucketStart[v], end: bucketStart[v] + bucketCount[v] });
    const cols = Math.max(1, Math.ceil((w + bleed * 2) / CELL));
    const rows = Math.max(1, Math.ceil((h + bleed * 2) / CELL));
    let grid: number[][];
    if (prev && prev.cols === cols && prev.rows === rows) {
        grid = prev.grid;
        for (const cellArr of grid) cellArr.length = 0;
    } else {
        grid = Array.from({ length: cols * rows }, () => []);
    }
    for (let i = 0; i < count; i++) {
        if (bucketOf[i] < N0) continue;
        const o = i * STRIDE;
        const rch = S[o + 3] + Math.abs(S[o + 4]) + 2;
        const x0 = Math.max(0, Math.floor((S[o] - rch + bleed) / CELL));
        const x1 = Math.min(cols - 1, Math.floor((S[o] + rch + bleed) / CELL));
        const y0 = Math.max(0, Math.floor((S[o + 1] - rch + bleed) / CELL));
        const y1 = Math.min(rows - 1, Math.floor((S[o + 1] + rch + bleed) / CELL));
        for (let gy = y0; gy <= y1; gy++) for (let gx = x0; gx <= x1; gx++) grid[gy * cols + gx].push(i);
    }
    return {
        S,
        count,
        order,
        buckets,
        stencil: sil.stencil,
        solidStencil: sil.solidStencil,
        padColor: opts.padColor ?? null,
        grid,
        cols,
        rows,
        cell: CELL,
        bleed,
        w,
        h,
        base: [bh, bs, bl],
        blots,
    };
}
