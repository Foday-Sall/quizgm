/** The progress bar shows ten question dots at a time. */
export const PAGE_SIZE = 10;

export function progressPage(index: number, total: number) {
    const start = Math.floor(index / PAGE_SIZE) * PAGE_SIZE;
    const end = Math.min(start + PAGE_SIZE, total);
    const percent = end > start ? Math.round(((index - start + 1) / (end - start)) * 100) : 0;
    return { start, end, percent };
}
