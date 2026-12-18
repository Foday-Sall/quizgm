import type { ExamSystem } from '@/data/subjects';
import { readStored, writeStored } from '@/lib/storage';

/** Kept outside the account data, so the GABECE/WASSCE choice survives signing out. */
const EXAM_KEY = 'qx-exam-system';

export function deviceExam(): ExamSystem | null {
    const value = readStored(EXAM_KEY);
    return value === 'gabece' || value === 'wassce' ? value : null;
}

export const rememberExam = (exam: ExamSystem) => writeStored(EXAM_KEY, exam);
