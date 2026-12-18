export type FurShape = 'folder' | 'card' | 'heart';

export interface CoatOptions {
    color: string;
    shape: FurShape;
    fluff: number;
    density: number;
    mess: number;
    seed: number;
    padColor?: string;
}

export interface FurOptions extends CoatOptions {
    pettable?: boolean;
}

export interface Silhouette {
    mask: Uint8ClampedArray;
    stencil: HTMLCanvasElement;
    solidStencil: HTMLCanvasElement;
    peri: { x: number; y: number; nx: number; ny: number; hole: boolean }[];
    insideCount: number;
}

export interface Bucket {
    c: string;
    w: number;
    tip: boolean;
    under: boolean;
    start: number;
    end: number;
}
export interface Coat {
    S: Float32Array;
    count: number;
    order: Int32Array;
    buckets: Bucket[];
    stencil: HTMLCanvasElement;
    solidStencil: HTMLCanvasElement;
    padColor: string | null;
    grid: number[][];
    cols: number;
    rows: number;
    cell: number;
    bleed: number;
    w: number;
    h: number;
    base: [number, number, number];
    blots: { x: number; y: number; r: number; c: string }[];
}
