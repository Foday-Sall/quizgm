/** Each strand takes STRIDE floats: x, y, angle, length, bend, deflection, velocity. */
export const STRIDE = 7;
export const CELL = 48;
export const SPRING = 0.1;
export const DAMP = 0.88;
export const SETTLED = 4e-3;

/** Strand palette sizes: under-coat, main coat and highlights. */
export const N0 = 10;
export const N1 = 12;
export const N2 = 8;
export const NBUCKETS = N0 + N1 + N2;
