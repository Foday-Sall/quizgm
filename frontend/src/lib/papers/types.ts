import type { Question } from '@/data/questions';

export interface PaperSummary {
    id: number;
    year: number;
    title: string;
    questions: number;
}

export interface CachedPaper {
    year: number;
    title: string;
    questions: Question[];
}

export interface YearRow {
    year: number;
    questions: number;
    papers: PaperSummary[];
}
