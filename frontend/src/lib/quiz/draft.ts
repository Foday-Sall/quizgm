import type { Question } from '@/data/questions';
import { currentUser } from '@/lib/auth';
import { readJson, removeStored, storedKeys, writeStored } from '@/lib/storage';
import type { Draft, DraftProgress } from './types';

/**
 * An unfinished quiz is saved in two parts: the questions once at the start, and the
 * progress (a few numbers) after every move. Saving progress no longer rewrites every question.
 */
const PREFIX = 'qx-quiz-draft-v2:';
const QUESTIONS_SUFFIX = ':questions';
const MAX_AGE_MS = 14 * 86_400_000;

const questionsKey = (key: string) => key + QUESTIONS_SUFFIX;

export const draftKey = (subject: string, quizId: string) => `${PREFIX}${currentUser()?.email ?? 'guest'}:${subject}:${quizId}`;

export const saveDraftQuestions = (key: string, questions: Question[]) => writeStored(questionsKey(key), JSON.stringify(questions));

export function saveDraftProgress(key: string, { index, selected, hearts, wild, savedAt }: DraftProgress) {
    const progress: DraftProgress = { index, selected, hearts, wild, savedAt };
    writeStored(key, JSON.stringify(progress));
}

export function readDraft(key: string): Draft | null {
    const progress = readJson<DraftProgress & { questions?: Question[] }>(key);
    if (!progress) return null;
    // Drafts saved before the split kept their questions inline: move them to their own key.
    if (progress.questions) saveDraftQuestions(key, progress.questions);
    const questions = progress.questions ?? readJson<Question[]>(questionsKey(key));
    const inRange = Number.isInteger(progress.index) && progress.index >= 0 && progress.index < (questions?.length ?? 0);
    return questions && inRange ? { ...progress, questions } : null;
}

export function clearDraft(key: string) {
    removeStored(key);
    removeStored(questionsKey(key));
}

/** Drops quizzes abandoned for two weeks, so storage does not fill with old drafts. */
export function pruneOldDrafts(now = Date.now()) {
    for (const key of storedKeys(PREFIX)) {
        if (key.endsWith(QUESTIONS_SUFFIX)) continue;
        const savedAt = readJson<DraftProgress>(key)?.savedAt ?? 0;
        if (now - savedAt > MAX_AGE_MS) clearDraft(key);
    }
}
