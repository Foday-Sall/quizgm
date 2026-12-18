import { loadState, saveState } from './store';

/** Uses one heart (starting a quiz, or a wrong answer) and returns the hearts left. */
export function spendHeart(): number {
    const s = loadState();
    if (s.hearts <= 0) return 0;
    s.hearts -= 1;
    s.heartsRefillFrom ??= Date.now();
    saveState(s);
    return s.hearts;
}
