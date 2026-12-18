/** Typed access to `window.QUIZGM`, printed by the plugin in the app shell. */

export interface QuizgmBootstrap {
    /** REST base, e.g. "/wp-json/quizgm/v1". */
    restUrl: string;
    /** The current X-WP-Nonce. */
    nonce: string;
    /** Whether the request came with a WordPress login cookie. */
    loggedIn: boolean;
    /** Cloudflare Turnstile site key; empty when the check is off. */
    turnstileSiteKey?: string;
    /** The signed-in user, as rendered by the server (or null). */
    user: { name: string; email: string; avatarUrl?: string | null } | null;
}

declare global {
    interface Window {
        QUIZGM?: QuizgmBootstrap;
    }
}
