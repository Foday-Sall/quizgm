/** Accounts: sign in, sign up, sign out and password reset, against the Quiz Gm WordPress API. */
import { ApiError, api, clearSession, saveSession, sessionUser, setNonce, submitForm, type SessionUser } from '@/lib/api';
import { userMessage } from '@/lib/network';

interface AuthResponse {
    user: SessionUser;
    nonce: string;
}

/** The signed-in user, or null. Synchronous, so pages can read it on render. */
export const currentUser = (): SessionUser | null => sessionUser();

/** Turns a failed request into the sentence shown on the form. */
const errorText = (error: unknown): string => (error instanceof ApiError ? error.message : userMessage(error));

/** A sign-in reply from the server: the profile plus a nonce for the new cookie session. */
const finishSignIn = ({ user, nonce }: AuthResponse) => {
    saveSession(user);
    setNonce(nonce);
};

/** Returns an error message, or null on success. */
export async function signIn(email: string, password: string): Promise<string | null> {
    try {
        finishSignIn(await submitForm<AuthResponse>('/login', { email: email.trim(), password }));
        return null;
    } catch (error) {
        return errorText(error);
    }
}

/** Returns an error message, or null on success. */
export async function signUp(name: string, email: string, password: string): Promise<string | null> {
    try {
        await submitForm<{ message: string }>('/register', {
            name: name.trim(),
            email: email.trim().toLowerCase(),
            password,
        });
        return null;
    } catch (error) {
        return errorText(error);
    }
}

export async function verifyEmailCode(email: string, code: string): Promise<string | null> {
    try {
        finishSignIn(await submitForm<AuthResponse>('/verify-email', { email: email.trim().toLowerCase(), code }));
        return null;
    } catch (error) {
        return errorText(error);
    }
}

export async function resendVerificationCode(email: string): Promise<string | null> {
    try {
        await submitForm('/resend-verification', { email: email.trim().toLowerCase() });
        return null;
    } catch (error) {
        return errorText(error);
    }
}

/** Ends the session on the server (best effort, so wait for it before leaving the page) and clears it on this device. */
export async function signOut(): Promise<void> {
    await api('/logout', { method: 'POST' }).catch(() => undefined);
    clearSession();
}

/** Asks for a reset code by email. The answer is the same whether or not the email has an account. */
export async function requestPasswordReset(email: string): Promise<string | null> {
    try {
        await submitForm('/forgot-password', { email: email.trim().toLowerCase() });
        return null;
    } catch (error) {
        return errorText(error);
    }
}

/** Sets a new password with the 6-digit code from the reset email. Returns an error message, or null on success. */
export async function resetPassword(email: string, code: string, password: string): Promise<string | null> {
    try {
        await submitForm('/reset-password', { email: email.trim().toLowerCase(), code, password });
        return null;
    } catch (error) {
        return errorText(error);
    }
}

/** Start the server-side OAuth flow; the plugin keeps the client secret off the browser. */
export function startGoogleSignIn() {
    const restBase = (window.QUIZGM?.restUrl ?? '/wp-json/quizgm/v1').replace(/\/+$/, '');
    window.location.assign(`${restBase}/google/start`);
}

/** Adopt the native WordPress cookie established by Google's server callback. */
export async function completeGoogleSignIn(): Promise<string | null> {
    try {
        const { user } = await api<{ user: SessionUser }>('/me');
        saveSession(user);
        return null;
    } catch (error) {
        return errorText(error);
    }
}
