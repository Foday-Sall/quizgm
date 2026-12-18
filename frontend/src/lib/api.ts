/**
 * Client for the Quiz Gm WordPress REST API (namespace `quizgm/v1`).
 * Requests are same-origin, authenticated by WordPress's native HttpOnly login
 * cookie plus the `X-WP-Nonce` printed by the plugin as `window.QUIZGM`.
 * No token is stored: the session lives in the cookie, and the user profile is
 * kept only as a display cache for the signed-in session.
 */
import { captchaHeader, resetCaptcha } from '@/lib/captcha';
import { NetworkError, requestWithRetry } from '@/lib/network';

const USER_KEY = 'quizgm-user';

export interface SessionUser {
    name: string;
    email: string;
    /** Link to the profile photo, or null when none is set. */
    avatarUrl?: string | null;
}

/** An HTTP error the server explained, e.g. a validation message. */
export class ApiError extends Error {
    constructor(
        message: string,
        readonly status: number,
    ) {
        super(message);
        this.name = 'ApiError';
    }
}

const restBase = (): string => (window.QUIZGM?.restUrl ?? '/wp-json/quizgm/v1').replace(/\/+$/, '');

/** Plain permalinks make the base `/?rest_route=/quizgm/v1`, so a query string in the path must join with `&`. */
const endpoint = (path: string): string => {
    const base = restBase();
    return base + (base.includes('?') ? path.replace('?', '&') : path);
};

const patchBootstrap = (patch: Partial<NonNullable<Window['QUIZGM']>>) => {
    if (window.QUIZGM) Object.assign(window.QUIZGM, patch);
};

/** Keeps the nonce current; the server sends a fresh one after any sign-in change. */
export function setNonce(nonce: string) {
    patchBootstrap({ nonce });
}

const cacheUser = (): SessionUser | null => {
    try {
        return JSON.parse(localStorage.getItem(USER_KEY) ?? 'null') as SessionUser | null;
    } catch {
        return null;
    }
};

/**
 * The signed-in user, or null. Synchronous, so pages can read it on render:
 * the server prints `window.QUIZGM.user` for logged-in sessions on every page
 * load, and the cache covers the window between a fresh sign-in and a reload.
 */
export function sessionUser(): SessionUser | null {
    const boot = window.QUIZGM;
    if (boot) {
        if (!boot.loggedIn) return null;
        return boot.user ?? cacheUser();
    }
    return cacheUser();
}

export function saveSession(user: SessionUser) {
    try {
        localStorage.setItem(USER_KEY, JSON.stringify(user));
    } catch {
        // Private mode or full storage: the in-memory bootstrap below still keeps the user signed in.
    }
    patchBootstrap({ loggedIn: true, user });
}

export function clearSession() {
    localStorage.removeItem(USER_KEY);
    patchBootstrap({ loggedIn: false, user: null });
}

function requestHeaders(hasBody: boolean): Record<string, string> {
    return {
        Accept: 'application/json',
        ...(window.QUIZGM?.nonce ? { 'X-WP-Nonce': window.QUIZGM.nonce } : {}),
        ...(hasBody ? { 'Content-Type': 'application/json' } : {}),
    };
}

interface ApiOptions {
    method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
    /** A JSON value, or a FormData upload (sent as multipart, so the browser sets the Content-Type). */
    body?: unknown;
}

/** Calls the API with timeouts and retries. Throws NetworkError for connection and server problems. */
export async function api<T>(path: string, { method = 'GET', body }: ApiOptions = {}): Promise<T> {
    const isUpload = body instanceof FormData;
    const res = await requestWithRetry(endpoint(path), {
        method,
        headers: requestHeaders(body !== undefined && !isUpload),
        credentials: 'same-origin',
        body: body === undefined ? undefined : isUpload ? body : JSON.stringify(body),
        retries: method === 'GET' ? 2 : 0,
    }).catch((error: unknown) => {
        if (error instanceof NetworkError && error.kind === 'auth') clearSession();
        throw error;
    });
    keepNonceFresh(res);
    return (await res.json()) as T;
}

/**
 * Sends a form (sign in, sign up, reset). Unlike api(), it keeps the server's own message
 * (for example "That email already has an account.") and throws ApiError with it.
 */
export async function submitForm<T>(path: string, body?: unknown): Promise<T> {
    let res: Response;
    try {
        res = await fetch(endpoint(path), {
            method: 'POST',
            headers: { ...requestHeaders(body !== undefined), ...captchaHeader() },
            credentials: 'same-origin',
            body: body === undefined ? undefined : JSON.stringify(body),
        });
    } catch {
        throw new NetworkError('offline');
    }
    keepNonceFresh(res);
    resetCaptcha();
    const data = (await res.json().catch(() => ({}))) as { message?: string; errors?: Record<string, string[]> };
    if (!res.ok) {
        const firstError = data.errors ? Object.values(data.errors)[0]?.[0] : undefined;
        throw new ApiError(firstError ?? data.message ?? 'Something went wrong. Please try again.', res.status);
    }
    return data as T;
}

/** The server stamps every quizgm response with a fresh nonce; adopt it so long sessions never expire. */
function keepNonceFresh(res: Response) {
    const fresh = res.headers.get('X-Quizgm-Nonce');
    if (fresh) setNonce(fresh);
}
