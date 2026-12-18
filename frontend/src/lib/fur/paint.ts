import { hsl, toHsl } from './color';
import { STRIDE } from './constants';
import type { Coat } from './types';

export function drawPads(ctx: CanvasRenderingContext2D, coat: Coat, padColorIn: string) {
    const [ph, ps, pl] = toHsl(padColorIn);
    ctx.drawImage(coat.solidStencil, 0, 0, coat.w, coat.h);
    ctx.globalCompositeOperation = 'source-atop';
    const g = ctx.createLinearGradient(0, 0, 0, coat.h);
    g.addColorStop(0, hsl(ph, ps, pl + 6));
    g.addColorStop(1, hsl(ph, ps + 4, pl - 12));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, coat.w, coat.h);
    ctx.globalCompositeOperation = 'source-over';
}
export function drawBase(ctx: CanvasRenderingContext2D, coat: Coat) {
    const [bh, bs, bl] = coat.base;
    ctx.drawImage(coat.stencil, 0, 0, coat.w, coat.h);
    ctx.globalCompositeOperation = 'source-atop';
    const g = ctx.createLinearGradient(0, 0, 0, coat.h);
    g.addColorStop(0, hsl(bh, bs * 0.9, bl - 8));
    g.addColorStop(1, hsl(bh, bs * 0.95, bl - 20));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, coat.w, coat.h);
    for (const b of coat.blots) {
        const rg2 = ctx.createRadialGradient(b.x, b.y, 0, b.x, b.y, b.r);
        rg2.addColorStop(0, b.c);
        rg2.addColorStop(1, 'rgba(0,0,0,0)');
        ctx.fillStyle = rg2;
        ctx.fillRect(b.x - b.r, b.y - b.r, b.r * 2, b.r * 2);
    }
    const r = Math.max(coat.w, coat.h) * 0.55;
    const rg = ctx.createRadialGradient(coat.w / 2, coat.h * 0.42, r * 0.1, coat.w / 2, coat.h * 0.42, r);
    rg.addColorStop(0, 'rgba(255,255,255,0.14)');
    rg.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, coat.w, coat.h);
    ctx.globalCompositeOperation = 'source-over';
}
export function strokeBuckets(ctx: CanvasRenderingContext2D, coat: Coat, under: boolean) {
    ctx.lineCap = 'round';
    const S = coat.S,
        order = coat.order;
    for (const b of coat.buckets) {
        if (b.under !== under) continue;
        ctx.strokeStyle = b.c;
        ctx.lineWidth = b.w;
        ctx.beginPath();
        if (b.tip) {
            for (let k = b.start; k < b.end; k++) {
                const o = order[k] * STRIDE;
                const x = S[o],
                    y = S[o + 1],
                    len = S[o + 3],
                    a = S[o + 2] + S[o + 5],
                    ca = S[o + 2] + S[o + 5] * 0.55;
                const cxp = x + Math.cos(ca) * len * 0.55 - Math.sin(ca) * S[o + 4];
                const cyp = y + Math.sin(ca) * len * 0.55 + Math.cos(ca) * S[o + 4];
                const tx = x + Math.cos(a) * len,
                    ty = y + Math.sin(a) * len;
                ctx.moveTo((x + 2 * cxp + tx) / 4, (y + 2 * cyp + ty) / 4);
                ctx.quadraticCurveTo((cxp + tx) / 2, (cyp + ty) / 2, tx, ty);
            }
        } else {
            for (let k = b.start; k < b.end; k++) {
                const o = order[k] * STRIDE;
                const x = S[o],
                    y = S[o + 1],
                    len = S[o + 3],
                    a = S[o + 2] + S[o + 5],
                    ca = S[o + 2] + S[o + 5] * 0.55;
                const cxp = x + Math.cos(ca) * len * 0.55 - Math.sin(ca) * S[o + 4];
                const cyp = y + Math.sin(ca) * len * 0.55 + Math.cos(ca) * S[o + 4];
                ctx.moveTo(x, y);
                ctx.quadraticCurveTo(cxp, cyp, x + Math.cos(a) * len, y + Math.sin(a) * len);
            }
        }
        ctx.stroke();
    }
}
export function paint(ctx: CanvasRenderingContext2D, coat: Coat, base: HTMLCanvasElement) {
    ctx.clearRect(-coat.bleed, -coat.bleed, coat.w + coat.bleed * 2, coat.h + coat.bleed * 2);
    ctx.drawImage(base, -coat.bleed, -coat.bleed, coat.w + coat.bleed * 2, coat.h + coat.bleed * 2);
    strokeBuckets(ctx, coat, false);
}
