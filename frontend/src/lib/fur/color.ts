let hslProbe: CanvasRenderingContext2D | null = null;
export function toHsl(colorIn: string): [number, number, number] {
    if (!hslProbe) {
        const cv = document.createElement('canvas');
        cv.width = cv.height = 1;
        hslProbe = cv.getContext('2d');
    }
    const x = hslProbe!;
    x.fillStyle = '#000';
    x.fillStyle = colorIn;
    const std = x.fillStyle;
    let r = 0,
        g = 0,
        b = 0;
    if (std.startsWith('#')) {
        r = parseInt(std.slice(1, 3), 16);
        g = parseInt(std.slice(3, 5), 16);
        b = parseInt(std.slice(5, 7), 16);
    } else {
        const m = std.match(/[\d.]+/g);
        if (m) [r, g, b] = [Number(m[0]), Number(m[1]), Number(m[2])];
    }
    r /= 255;
    g /= 255;
    b /= 255;
    const max = Math.max(r, g, b);
    const min = Math.min(r, g, b);
    const l = (max + min) / 2;
    if (max === min) return [0, 0, l * 100];
    const dlt = max - min;
    const s = l > 0.5 ? dlt / (2 - max - min) : dlt / (max + min);
    let h: number;
    if (max === r) h = ((g - b) / dlt + (g < b ? 6 : 0)) / 6;
    else if (max === g) h = ((b - r) / dlt + 2) / 6;
    else h = ((r - g) / dlt + 4) / 6;
    return [h * 360, s * 100, l * 100];
}
export function hsl(h: number, s: number, l: number, a = 1) {
    return `hsl(${h.toFixed(1)} ${Math.max(0, Math.min(100, s)).toFixed(1)}% ${Math.max(0, Math.min(98, l)).toFixed(1)}% / ${a})`;
}
