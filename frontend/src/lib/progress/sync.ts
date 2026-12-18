import { api, sessionUser } from '@/lib/api';
import type { LearnState } from './types';

const SYNC_DELAY_MS = 800;

/** True when someone is signed in, so progress should be saved to the server. */
export const hasSession = (): boolean => Boolean(sessionUser());

let syncTimer: ReturnType<typeof setTimeout> | undefined;
let pending: LearnState | null = null;

let savedExam: string | null = null;

/** Records the exam system the server already holds, so unchanged progress never causes a request. */
export const markExamSynced = (exam: string | null) => {
    savedExam = exam;
};

/** Saves the exam system when it differs from the server's copy. Offline, the local copy stays and the next change retries. */
async function upsert(s: LearnState) {
    if (!hasSession() || s.examSystem === savedExam) return;
    try {
        await api('/progress', { method: 'PUT', body: { examSystem: s.examSystem } });
        savedExam = s.examSystem;
    } catch {
        // Offline or rejected: the next change retries.
    }
}

/** Batches rapid changes into one request. */
export function queueSync(s: LearnState) {
    if (!hasSession()) return;
    pending = s;
    clearTimeout(syncTimer);
    syncTimer = setTimeout(() => {
        if (pending) void upsert(pending);
        pending = null;
    }, SYNC_DELAY_MS);
}

/** Sends any waiting change right away. Call before signing out so nothing is lost. */
export async function flushSync() {
    clearTimeout(syncTimer);
    const s = pending;
    pending = null;
    if (s) await upsert(s);
}
