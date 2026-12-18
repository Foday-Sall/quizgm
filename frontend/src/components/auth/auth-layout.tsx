import { type ReactNode, useEffect, useRef } from 'react';
import { hideCaptcha, showCaptcha } from '@/lib/captcha';
import { usePageMeta } from '@/hooks/use-page-meta';
import '@/styles/app.css';

/** Auth page layout: grid-paper background with the card centred. */
export function AuthLayout({ title, description, children }: { title: string; description: string; children: ReactNode }) {
    usePageMeta(title, description);
    useEffect(() => {
        document.documentElement.classList.add('qz-auth');
        return () => document.documentElement.classList.remove('qz-auth');
    }, []);
    return (
        <>
            <div className="grid-overlay" aria-hidden="true" />
            <div className="auth-container">{children}</div>
        </>
    );
}

export function GoogleIcon() {
    return (
        <svg className="size-5" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid" viewBox="0 0 256 262">
            <path
                fill="#4285F4"
                d="M255.878 133.451c0-10.734-.871-18.567-2.756-26.69H130.55v48.448h71.947c-1.45 12.04-9.283 30.172-26.69 42.356l-.244 1.622 38.755 30.023 2.685.268c24.659-22.774 38.875-56.282 38.875-96.027"
            />
            <path
                fill="#34A853"
                d="M130.55 261.1c35.248 0 64.839-11.605 86.453-31.622l-41.196-31.913c-11.024 7.688-25.82 13.055-45.257 13.055-34.523 0-63.824-22.773-74.269-54.25l-1.531.13-40.298 31.187-.527 1.465C35.393 231.798 79.49 261.1 130.55 261.1"
            />
            <path
                fill="#FBBC05"
                d="M56.281 156.37c-2.756-8.123-4.351-16.827-4.351-25.82 0-8.994 1.595-17.697 4.206-25.82l-.073-1.73L15.26 71.312l-1.335.635C5.077 89.644 0 109.517 0 130.55s5.077 40.905 13.925 58.602l42.356-32.782"
            />
            <path
                fill="#EB4335"
                d="M130.55 50.479c24.514 0 41.05 10.589 50.479 19.438l36.844-35.974C195.245 12.91 165.798 0 130.55 0 79.49 0 35.393 29.301 13.925 71.947l42.211 32.783c10.59-31.477 39.891-54.251 74.414-54.251"
            />
        </svg>
    );
}

/** Google sign-in button; each auth page supplies the OAuth-start action. */
export function GoogleButton({ onClick }: { onClick: () => void }) {
    return (
        <button
            type="button"
            onClick={onClick}
            className="flex h-12 w-full items-center justify-center gap-3 rounded-none border-2 border-black bg-white px-6 text-base font-bold text-black uppercase shadow-[4px_4px_0_0_#000] transition-all hover:brightness-95 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none md:h-11"
        >
            <GoogleIcon />
            Continue with Google
        </button>
    );
}

export function OrDivider({ className = 'auth-divider my-4' }: { className?: string }) {
    return (
        <div className={`${className} flex items-center gap-3`}>
            <div className="h-px flex-1 bg-black/20" />
            <span className="text-xs font-semibold tracking-wide text-gray-500 uppercase">or</span>
            <div className="h-px flex-1 bg-black/20" />
        </div>
    );
}

/** Cloudflare Turnstile; draws nothing while no site key is saved in the WordPress settings. */
export function CaptchaSpace() {
    const box = useRef<HTMLDivElement>(null);
    useEffect(() => {
        if (box.current) void showCaptcha(box.current).catch(() => undefined);
        return hideCaptcha;
    }, []);
    return <div ref={box} className="turnstile-wrap mt-2" />;
}

export const inputClass =
    'h-12 w-full rounded-xl border-2 border-black pl-10 text-base focus-visible:border-black focus-visible:ring-0 md:h-11';
export const primaryButtonClass =
    'h-12 w-full rounded-none border-2 border-black bg-sky-600 px-6 text-base font-bold text-white uppercase shadow-[4px_4px_0_0_#000] transition-all hover:brightness-95 active:translate-x-[4px] active:translate-y-[4px] active:shadow-none md:h-11';
export const iconSlotClass = 'pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-gray-500';
