/* Shared request helper: timeouts, retries with backoff, and clear error kinds for the UI. */

export type NetworkErrorKind = 'offline' | 'timeout' | 'server' | 'auth' | 'unknown';

export class NetworkError extends Error {
    constructor(
        readonly kind: NetworkErrorKind,
        readonly status?: number,
    ) {
        super(kind);
        this.name = 'NetworkError';
    }
}

export interface RequestOptions extends RequestInit {
    /** Give up on one attempt after this long. */
    timeoutMs?: number;
    /** Extra attempts after the first, for slow or dropped connections. */
    retries?: number;
}

const RETRY_STATUS = new Set([408, 425, 429, 500, 502, 503, 504]);

/** Requests slower than this count as a sign of a slow connection. */
const SLOW_MS = 4000;
/** Fires 'slow' or 'fast' after each request, so the connection banner can react to real speed. */
export const connectionSignals = new EventTarget();
const signal = (type: 'slow' | 'fast') => connectionSignals.dispatchEvent(new Event(type));
const sleep = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Fetch with a timeout, retrying network failures and temporary server errors with backoff (0.5s, 1s, ...). */
export async function requestWithRetry(url: string, options: RequestOptions = {}): Promise<Response> {
    const { timeoutMs = 15000, retries = 2, ...init } = options;
    let lastError: NetworkError = new NetworkError('unknown');

    for (let attempt = 0; attempt <= retries; attempt++) {
        if (attempt > 0) await sleep(500 * 2 ** (attempt - 1));
        const controller = new AbortController();
        const timer = setTimeout(() => controller.abort(), timeoutMs);
        const started = performance.now();
        let res: Response;
        try {
            res = await fetch(url, { ...init, signal: controller.signal });
        } catch (error) {
            clearTimeout(timer);
            if (error instanceof Error && error.name === 'AbortError') signal('slow');
            if (typeof navigator !== 'undefined' && navigator.onLine === false) lastError = new NetworkError('offline');
            else if (error instanceof Error && error.name === 'AbortError') lastError = new NetworkError('timeout');
            else lastError = new NetworkError('unknown');
            continue;
        }
        clearTimeout(timer);
        const took = performance.now() - started;
        if (took > SLOW_MS) signal('slow');
        else if (took < SLOW_MS / 3) signal('fast');
        if (res.ok) return res;
        if (res.status === 401) throw new NetworkError('auth', 401);
        lastError = new NetworkError('server', res.status);
        if (!RETRY_STATUS.has(res.status)) throw lastError;
    }
    throw lastError;
}

/** A sentence a player can understand, for any error from the helper above. */
export function userMessage(error: unknown): string {
    const kind = error instanceof NetworkError ? error.kind : 'unknown';
    switch (kind) {
        case 'offline':
            return "You're offline. Check your connection and try again.";
        case 'timeout':
            return 'The connection is slow and the request took too long. Please try again.';
        case 'auth':
            return 'Your session has ended. Please sign in again.';
        case 'server':
            return 'The server had a problem. Please try again in a moment.';
        default:
            return 'Something went wrong. Please try again.';
    }
}
