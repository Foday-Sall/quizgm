import type { Question } from '@/data/questions';
import { api } from '@/lib/api';
import { writePaperCache } from './cache';
import { paperOption, paperText } from './text';
import type { CachedPaper, PaperSummary } from './types';

interface ApiQuestion {
    id: number;
    year: number;
    number: number | null;
    section: string;
    instruction: string;
    question: string;
    options: string[];
    passage?: { id: number; section: string; text: string };
    image?: string;
    answerKnown: boolean;
}

const toQuestion = (row: ApiQuestion): Question => ({
    id: row.id,
    q: paperText(row.question),
    options: row.options.map(paperOption),
    questionNumber: row.number === null ? undefined : String(row.number),
    instructionText: paperText(row.instruction) || undefined,
    passageText: paperText(row.passage?.text) || undefined,
    imageUrl: row.image || undefined,
    answer: row.answerKnown ? undefined : null,
});

export function fetchPapers(subject: string): Promise<PaperSummary[]> {
    return api<PaperSummary[]>(`/papers/paper-list?subject=${encodeURIComponent(subject)}`);
}

/** Loads every question of one paper, in paper order, and caches it for the quiz page. */
export async function loadPaper(subject: string, paper: PaperSummary): Promise<CachedPaper> {
    const rows = await api<ApiQuestion[]>(`/papers/paper-questions?subject=${encodeURIComponent(subject)}&paper=${paper.id}`);
    if (rows.length === 0) throw new Error('This paper has no questions');
    const cached: CachedPaper = { year: paper.year, title: paper.title, questions: rows.map(toQuestion) };
    writePaperCache(String(paper.id), cached);
    return cached;
}
