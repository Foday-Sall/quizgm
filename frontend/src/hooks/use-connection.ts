import { useSyncExternalStore } from 'react';
import { connectionSignals } from '@/lib/network';

/*
 * Connection state for the banner, kept outside React so every page shares it:
 * - offline: shown until the device is back online,
 * - back online: shown for a few seconds, then it goes away by itself,
 * - slow: shown for a few seconds when the connection is really slow (2G, or requests taking > 4 s),
 *   then hidden; it won't nag again for a few minutes, and the player can close it.
 */

type NetworkInfo = {
    effectiveType?: string;
    saveData?: boolean;
    addEventListener?: (type: string, fn: () => void) => void;
};

export interface ConnectionState {
    online: boolean;
    /** True for a few seconds after the connection comes back. */
    recovered: boolean;
    /** True while the "slow connection" note is showing. */
    slow: boolean;
}

const RECOVERED_MS = 2500;
const SLOW_VISIBLE_MS = 6000;
const SLOW_QUIET_MS = 3 * 60 * 1000;

const listeners = new Set<() => void>();
let state: ConnectionState = { online: true, recovered: false, slow: false };
let recoveredTimer: ReturnType<typeof setTimeout> | undefined;
let slowTimer: ReturnType<typeof setTimeout> | undefined;
let lastSlowShown = -Infinity;

function set(next: Partial<ConnectionState>) {
    const merged = { ...state, ...next };
    if (merged.online === state.online && merged.recovered === state.recovered && merged.slow === state.slow) return;
    state = merged;
    listeners.forEach((listener) => listener());
}

const connection = () => (navigator as Navigator & { connection?: NetworkInfo }).connection;
const looksVerySlow = () => ['slow-2g', '2g'].includes(connection()?.effectiveType ?? '');

function showSlow() {
    if (!state.online || Date.now() - lastSlowShown < SLOW_QUIET_MS) return;
    lastSlowShown = Date.now();
    set({ slow: true });
    clearTimeout(slowTimer);
    slowTimer = setTimeout(() => set({ slow: false }), SLOW_VISIBLE_MS);
}

function hideSlow() {
    clearTimeout(slowTimer);
    set({ slow: false });
}

if (typeof window !== 'undefined') {
    state = { online: navigator.onLine, recovered: false, slow: false };
    window.addEventListener('offline', () => {
        clearTimeout(recoveredTimer);
        hideSlow();
        set({ online: false, recovered: false });
    });
    window.addEventListener('online', () => {
        set({ online: true, recovered: true });
        clearTimeout(recoveredTimer);
        recoveredTimer = setTimeout(() => set({ recovered: false }), RECOVERED_MS);
    });
    connection()?.addEventListener?.('change', () => (looksVerySlow() ? showSlow() : hideSlow()));
    connectionSignals.addEventListener('slow', showSlow);
    connectionSignals.addEventListener('fast', hideSlow);
    if (looksVerySlow()) setTimeout(showSlow, 1500);
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

const getState = () => state;
const serverState: ConnectionState = { online: true, recovered: false, slow: false };

/** Live connection state: offline, just back online, or showing the slow-connection note. */
export function useConnection(): ConnectionState {
    return useSyncExternalStore(subscribe, getState, () => serverState);
}

/** Hides the slow-connection note now (the player closed it). */
export const dismissSlow = hideSlow;
