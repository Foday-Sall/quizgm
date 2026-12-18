import { HEART_REFILL_MS, MAX_HEARTS } from './constants';
import type { LearnState } from './types';

/** The state with hearts refilled for the time passed, or null when nothing changed. */
export function withRefill(s: LearnState, now = Date.now()): LearnState | null {
    if (s.hearts >= MAX_HEARTS) return s.heartsRefillFrom === null ? null : { ...s, heartsRefillFrom: null };
    if (s.heartsRefillFrom == null) return { ...s, heartsRefillFrom: now };
    const gained = Math.floor((now - s.heartsRefillFrom) / HEART_REFILL_MS);
    if (gained <= 0) return null;
    const hearts = Math.min(MAX_HEARTS, s.hearts + gained);
    return { ...s, hearts, heartsRefillFrom: hearts >= MAX_HEARTS ? null : s.heartsRefillFrom + gained * HEART_REFILL_MS };
}

export function nextHeartInSeconds(s: LearnState, now = Date.now()): number {
    if (s.hearts >= MAX_HEARTS || s.heartsRefillFrom == null) return 0;
    return Math.max(0, Math.ceil((s.heartsRefillFrom + HEART_REFILL_MS - now) / 1000));
}
