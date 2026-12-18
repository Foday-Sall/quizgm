import type { FurShape } from './types';

function folderD(w: number, h: number) {
    const r = Math.min(w, h) * 0.07;
    const rt = r * 0.8;
    const tabW = w * 0.4;
    const tabH = h * 0.16;
    const sl = tabH * 0.55;
    return [
        `M 0 ${h - r}`,
        `L 0 ${rt}`,
        `Q 0 0 ${rt} 0`,
        `L ${tabW - rt} 0`,
        `Q ${tabW} 0 ${tabW + sl * 0.45} ${tabH * 0.45}`,
        `L ${tabW + sl} ${tabH * 0.82}`,
        `Q ${tabW + sl * 1.6} ${tabH} ${tabW + sl * 2.2} ${tabH}`,
        `L ${w - r} ${tabH}`,
        `Q ${w} ${tabH} ${w} ${tabH + r}`,
        `L ${w} ${h - r}`,
        `Q ${w} ${h} ${w - r} ${h}`,
        `L ${r} ${h}`,
        `Q 0 ${h} 0 ${h - r}`,
        'Z',
    ].join(' ');
}
function cardD(w: number, h: number) {
    const r = Math.min(w, h) * 0.12;
    return [
        `M ${r} 0`,
        `L ${w - r} 0`,
        `Q ${w} 0 ${w} ${r}`,
        `L ${w} ${h - r}`,
        `Q ${w} ${h} ${w - r} ${h}`,
        `L ${r} ${h}`,
        `Q 0 ${h} 0 ${h - r}`,
        `L 0 ${r}`,
        `Q 0 0 ${r} 0`,
        'Z',
    ].join(' ');
}
function heartD(w: number, h: number) {
    const X = (v: number) => (v * w).toFixed(2);
    const Y = (v: number) => (v * h).toFixed(2);
    return [
        `M ${X(0.5)} ${Y(0.3)}`,
        `C ${X(0.5)} ${Y(0.14)} ${X(0.38)} ${Y(0.05)} ${X(0.26)} ${Y(0.05)}`,
        `C ${X(0.1)} ${Y(0.05)} ${X(0.02)} ${Y(0.18)} ${X(0.02)} ${Y(0.33)}`,
        `C ${X(0.02)} ${Y(0.58)} ${X(0.25)} ${Y(0.78)} ${X(0.5)} ${Y(0.96)}`,
        `C ${X(0.75)} ${Y(0.78)} ${X(0.98)} ${Y(0.58)} ${X(0.98)} ${Y(0.33)}`,
        `C ${X(0.98)} ${Y(0.18)} ${X(0.9)} ${Y(0.05)} ${X(0.74)} ${Y(0.05)}`,
        `C ${X(0.62)} ${Y(0.05)} ${X(0.5)} ${Y(0.14)} ${X(0.5)} ${Y(0.3)}`,
        'Z',
    ].join(' ');
}

export function shapePath(shape: FurShape, w: number, h: number): string {
    if (shape === 'card') return cardD(w, h);
    if (shape === 'heart') return heartD(w, h);
    return folderD(w, h);
}
