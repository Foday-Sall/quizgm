import { buildCoat } from './coat';
import { DAMP, SETTLED, SPRING, STRIDE } from './constants';
import { drawBase, drawPads, paint, strokeBuckets } from './paint';
import type { Coat, FurOptions } from './types';

/** Draws the fur into `canvasEl` (sized to `wrapEl`) and wires up petting. Returns a cleanup function. */
export function mountFur(wrapEl: HTMLElement, canvasEl: HTMLCanvasElement, options: FurOptions): () => void {
    const ctx = canvasEl.getContext('2d');
    if (!ctx) return () => {};
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let coat: Coat | null = null;
    let baseCv: HTMLCanvasElement | null = null;
    let raf = 0;
    let running = false;
    let lastT = 0;
    const active = new Set<number>();
    let lastPX: number | null = null;
    let lastPY: number | null = null;
    let lastW = 0,
        lastH = 0;
    // Reading layout on every pointer move forces a reflow, so the box is read once and reset on scroll or resize.
    let box: DOMRect | null = null;
    const forgetBox = () => {
        box = null;
    };

    const rebuild = () => {
        const r = wrapEl.getBoundingClientRect();
        const w = Math.round(r.width);
        const h = Math.round(r.height);
        if (w < 4 || h < 4) return;
        lastW = w;
        lastH = h;
        coat = buildCoat(w, h, options, coat);
        const dpr = Math.min(2, window.devicePixelRatio || 1);
        const bw = (w + coat.bleed * 2) * dpr;
        const bhh = (h + coat.bleed * 2) * dpr;
        if (canvasEl.width !== bw || canvasEl.height !== bhh) {
            canvasEl.width = bw;
            canvasEl.height = bhh;
            canvasEl.style.inset = `${-coat.bleed}px`;
            canvasEl.style.width = `${w + coat.bleed * 2}px`;
            canvasEl.style.height = `${h + coat.bleed * 2}px`;
        }
        ctx.setTransform(dpr, 0, 0, dpr, coat!.bleed * dpr, coat!.bleed * dpr);
        if (!baseCv || baseCv.width !== bw || baseCv.height !== bhh) {
            baseCv = document.createElement('canvas');
            baseCv.width = bw;
            baseCv.height = bhh;
        }
        const bctx = baseCv.getContext('2d')!;
        bctx.setTransform(dpr, 0, 0, dpr, coat!.bleed * dpr, coat!.bleed * dpr);
        bctx.clearRect(-coat!.bleed, -coat!.bleed, w + coat!.bleed * 2, h + coat!.bleed * 2);
        if (coat!.padColor) {
            drawPads(bctx, coat!, coat!.padColor);
            const tmp = document.createElement('canvas');
            tmp.width = bw;
            tmp.height = bhh;
            const tctx = tmp.getContext('2d')!;
            tctx.setTransform(dpr, 0, 0, dpr, coat!.bleed * dpr, coat!.bleed * dpr);
            drawBase(tctx, coat!);
            strokeBuckets(tctx, coat!, true);
            bctx.save();
            bctx.setTransform(1, 0, 0, 1, 0, 0);
            bctx.drawImage(tmp, 0, 0);
            bctx.restore();
        } else {
            drawBase(bctx, coat!);
            strokeBuckets(bctx, coat!, true);
        }
        active.clear();
        paint(ctx, coat!, baseCv);
    };

    const frame = (now: number) => {
        if (!coat || !baseCv) {
            running = false;
            return;
        }
        const f = Math.max(0.25, Math.min(3, (now - lastT) / 16.7));
        lastT = now;
        const S = coat.S;
        let any = false;
        for (const i of active) {
            const o = i * STRIDE;
            let v = S[o + 6];
            let dd = S[o + 5];
            v += -SPRING * dd * f;
            v *= Math.pow(DAMP, f);
            dd = Math.max(-1.1, Math.min(1.1, dd + v * f));
            if (Math.abs(dd) < SETTLED && Math.abs(v) < SETTLED) {
                dd = 0;
                v = 0;
                active.delete(i);
            }
            S[o + 5] = dd;
            S[o + 6] = v;
            any = true;
        }
        if (any) paint(ctx, coat, baseCv);
        if (active.size > 0) raf = requestAnimationFrame(frame);
        else running = false;
    };

    const wake = () => {
        if (running) return;
        running = true;
        lastT = performance.now();
        raf = requestAnimationFrame(frame);
    };

    const onMove = (e: PointerEvent) => {
        if (!coat) return;
        const r = (box ??= wrapEl.getBoundingClientRect());
        const px = e.clientX - r.left;
        const py = e.clientY - r.top;
        if (lastPX !== null && lastPY !== null) {
            const vx = px - lastPX;
            const vy = py - lastPY;
            const speed = Math.hypot(vx, vy);
            if (speed > 0.5) {
                const S = coat.S;
                const R = Math.max(24, Math.min(coat.w, coat.h) * 0.16);
                const R2 = R * R;
                const x0 = Math.max(0, Math.floor((px - R + coat.bleed) / coat.cell));
                const x1 = Math.min(coat.cols - 1, Math.floor((px + R + coat.bleed) / coat.cell));
                const y0 = Math.max(0, Math.floor((py - R + coat.bleed) / coat.cell));
                const y1 = Math.min(coat.rows - 1, Math.floor((py + R + coat.bleed) / coat.cell));
                for (let gy = y0; gy <= y1; gy++) {
                    for (let gx = x0; gx <= x1; gx++) {
                        for (const i of coat.grid[gy * coat.cols + gx]) {
                            const o = i * STRIDE;
                            const dx = S[o] - px;
                            const dy = S[o + 1] - py;
                            const d2 = dx * dx + dy * dy;
                            if (d2 > R2) continue;
                            const g = 1 - d2 / R2;
                            const push = (vx * -Math.sin(S[o + 2]) + vy * Math.cos(S[o + 2])) / S[o + 3];
                            S[o + 6] += push * g * 0.55;
                            active.add(i);
                        }
                    }
                }
                if (active.size > 0) wake();
            }
        }
        lastPX = px;
        lastPY = py;
    };

    const onLeave = () => {
        lastPX = null;
        lastPY = null;
    };

    rebuild();
    let resizeRaf = 0;
    const ro = new ResizeObserver(() => {
        forgetBox();
        const r = wrapEl.getBoundingClientRect();
        if (Math.round(r.width) === lastW && Math.round(r.height) === lastH) return;
        cancelAnimationFrame(raf);
        running = false;
        cancelAnimationFrame(resizeRaf);
        resizeRaf = requestAnimationFrame(() => rebuild());
    });
    ro.observe(wrapEl);
    const pets = options.pettable !== false && !reduce;
    if (pets) {
        wrapEl.addEventListener('pointermove', onMove);
        wrapEl.addEventListener('pointerleave', onLeave);
        window.addEventListener('scroll', forgetBox, { capture: true, passive: true });
    }
    return () => {
        ro.disconnect();
        cancelAnimationFrame(raf);
        cancelAnimationFrame(resizeRaf);
        if (pets) {
            wrapEl.removeEventListener('pointermove', onMove);
            wrapEl.removeEventListener('pointerleave', onLeave);
            window.removeEventListener('scroll', forgetBox, { capture: true });
        }
    };
}
