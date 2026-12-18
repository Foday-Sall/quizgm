/** Cloudflare Turnstile: draws the check on the sign-in pages and holds its one-use token for the next request. */
interface TurnstileApi {
    render(container: HTMLElement, options: { sitekey: string; callback: (token: string) => void; 'expired-callback': () => void; 'error-callback': () => void }): string;
    reset(widgetId: string): void;
    remove(widgetId: string): void;
}

declare global {
    interface Window {
        turnstile?: TurnstileApi;
    }
}

const SCRIPT_URL = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';

let token = '';
let widgetId: string | undefined;
let scriptLoaded: Promise<void> | undefined;

function loadScript(): Promise<void> {
    scriptLoaded ??= new Promise<void>((resolve, reject) => {
        const script = document.createElement('script');
        script.src = SCRIPT_URL;
        script.async = true;
        script.onload = () => resolve();
        script.onerror = () => reject(new Error('Turnstile did not load'));
        document.head.append(script);
    }).catch((error: unknown) => {
        scriptLoaded = undefined;
        throw error;
    });
    return scriptLoaded;
}

export async function showCaptcha(container: HTMLElement) {
    const sitekey = window.QUIZGM?.turnstileSiteKey;
    if (!sitekey) return;
    await loadScript();
    if (!container.isConnected || !window.turnstile) return;
    widgetId = window.turnstile.render(container, {
        sitekey,
        callback: (value) => {
            token = value;
        },
        'expired-callback': () => {
            token = '';
        },
        'error-callback': () => {
            token = '';
        },
    });
}

export function hideCaptcha() {
    if (widgetId) window.turnstile?.remove(widgetId);
    widgetId = undefined;
    token = '';
}

/** Tokens work once, so a fresh check is drawn after every submit. */
export function resetCaptcha() {
    token = '';
    if (widgetId) window.turnstile?.reset(widgetId);
}

export const captchaHeader = (): Record<string, string> => (token ? { 'X-Turnstile-Token': token } : {});
