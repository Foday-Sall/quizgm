import type { ExamSystem } from '@/data/subjects';
import { api } from '@/lib/api';
import { deviceExam } from './exam';
import { loadState, saveState } from './store';
import { hasSession, markExamSynced } from './sync';
import type { Attempt, LearnState } from './types';

interface ServerProgress {
    hearts: number;
    heartsRefillFrom: number | null;
    xp: number;
    streak: number;
    lastPlayed: string | null;
    examSystem: ExamSystem | null;
    completed: Record<string, number>;
}

/** Loads this account's progress from the server into the local copy, then returns it. */
export async function pullState(): Promise<LearnState> {
    const local = loadState();
    if (!hasSession()) return local;
    try {
        const [row, list] = await Promise.all([api<ServerProgress>('/progress'), api<Attempt[]>('/attempts')]);
        markExamSynced(row.examSystem ?? null);
        const next: LearnState = {
            ...local,
            attempts: list,
            hearts: row.hearts ?? local.hearts,
            heartsRefillFrom: row.heartsRefillFrom ?? null,
            xp: row.xp ?? local.xp,
            streak: row.streak ?? local.streak,
            lastPlayed: row.lastPlayed || null,
            // The choice made on this device wins, so signing out and back in never loses it.
            examSystem: deviceExam() ?? row.examSystem ?? local.examSystem,
            completed: row.completed ?? local.completed,
        };
        saveState(next);
        return next;
    } catch {
        return local;
    }
}
