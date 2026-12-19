/** Loads what the server used to print into the page: REST base, nonce, signed-in user and Turnstile key. */
export async function loadBootstrap(): Promise<void> {
    if (window.QUIZGM) return;
    try {
        const res = await fetch('/api/session', { credentials: 'same-origin', headers: { Accept: 'application/json' } });
        if (res.ok) window.QUIZGM = await res.json();
    } catch {
        // Offline: the app still renders, and its requests retry and show the network banner.
    }
}
