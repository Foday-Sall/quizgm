import { pctOf } from '@/lib/format';
import { api, sessionUser } from '@/lib/api';
import { MAX_SAVED_ATTEMPTS, XP_PER_CORRECT } from './constants';
import { loadState, saveState } from './store';
import type { Attempt, LearnState } from './types';

const DAY_MS = 86_400_000;
const dayKey = (daysAgo = 0) => new Date(Date.now() - daysAgo * DAY_MS).toISOString().slice(0, 10);

interface GradeInput {
    kind: 'topic' | 'paper';
    paperId: number | null;
    questionIds: number[];
    answers: (number | undefined)[];
}

interface GradeResponse {
    score: number;
    total: number;
    ungradedCount: number;
    attemptId: number;
    completedAt: string;
    streakIncreased: boolean;
    progress: Pick<LearnState, 'hearts' | 'heartsRefillFrom' | 'xp' | 'streak' | 'lastPlayed' | 'examSystem' | 'completed'>;
    questions: { answer: number | null; explanation: string }[];
}

/** Sends answers for authoritative grading and keeps an offline-only local result if the server is unreachable. */
export async function recordAttempt(
    attemptData: Omit<Attempt, 'id' | 'completedAt'>,
    grade: GradeInput,
): Promise<{ state: LearnState; streakIncreased: boolean; score: number; total: number; ungradedCount: number; questions?: GradeResponse['questions'] }> {
    const state = loadState();
    const today = dayKey();
    const localStreakIncreased = state.lastPlayed !== today;
    if (localStreakIncreased) state.streak = state.lastPlayed === dayKey(1) ? state.streak + 1 : 1;
    state.lastPlayed = today;
    state.xp += attemptData.score * XP_PER_CORRECT;
    if (attemptData.topicId) state.completed[attemptData.topicId] = Math.max(state.completed[attemptData.topicId] ?? 0, pctOf(attemptData.score, attemptData.totalQuestions));

    let savedScore = attemptData.score;
    let attemptId: string = crypto.randomUUID();
    let completedAt = new Date().toISOString();
    let streakIncreased = localStreakIncreased;
    let savedTotal = attemptData.totalQuestions;
    let ungradedCount = grade.questionIds.length - savedTotal;
    let gradedQuestions: GradeResponse['questions'] | undefined;
    if (sessionUser()) {
        try {
            const saved = await api<GradeResponse>('/quiz/grade', {
                method: 'POST',
                body: {
                    ...attemptData,
                    ...grade,
                    answers: grade.answers.map((answer) => answer ?? -1),
                },
            });
            savedScore = saved.score;
            savedTotal = saved.total;
            ungradedCount = saved.ungradedCount;
            attemptId = String(saved.attemptId);
            completedAt = saved.completedAt;
            streakIncreased = saved.streakIncreased;
            gradedQuestions = saved.questions;
            Object.assign(state, saved.progress);
        } catch {
            // Local practice remains available; only server-accepted grades affect account records.
        }
    }

    const attempt: Attempt = { ...attemptData, score: savedScore, totalQuestions: savedTotal, id: attemptId, completedAt };
    state.attempts = [attempt, ...state.attempts].slice(0, MAX_SAVED_ATTEMPTS);
    saveState(state);
    return { state, streakIncreased, score: savedScore, total: savedTotal, ungradedCount, questions: gradedQuestions };
}
