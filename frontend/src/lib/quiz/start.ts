import { type Question } from '@/data/questions';
import { loadState, spendHeart } from '@/lib/progress';
import { freshLifelines } from './constants';
import { pruneOldDrafts, readDraft, saveDraftProgress, saveDraftQuestions } from './draft';
import type { Draft, QuizStart } from './types';

// React StrictMode runs state initialisers twice in development. Remembering the first
// result keeps the second run from spending another heart.
const startedThisLoad = new Map<string, QuizStart>();

/** Restores an unfinished quiz, or starts a new one, which uses a heart. */
export function startOrResume(key: string, source: Question[] | null): QuizStart {
    const existing = startedThisLoad.get(key);
    if (existing) return existing;
    if (startedThisLoad.size === 0) pruneOldDrafts();
    const start = begin(key, source);
    startedThisLoad.set(key, start);
    return start;
}

/** Forgets a started quiz so opening it again later starts from the current state. */
export const forgetStart = (key: string) => void startedThisLoad.delete(key);

function begin(key: string, source: Question[] | null): QuizStart {
    const { hearts } = loadState();
    const saved = readDraft(key);
    // Hearts are shared across quizzes, so a resumed quiz takes the current pool.
    if (saved) return { status: 'resumed', draft: { ...saved, hearts } };
    if (hearts <= 0) return { status: 'out-of-hearts' };

    // Questions come first so a subject with none costs no heart.
    const questions = source ?? [];
    if (!questions.length) return { status: 'empty' };

    const draft: Draft = { questions, index: 0, selected: [], hearts: spendHeart(), wild: freshLifelines(), savedAt: Date.now() };
    saveDraftQuestions(key, questions);
    saveDraftProgress(key, draft);
    return { status: 'started', draft };
}
