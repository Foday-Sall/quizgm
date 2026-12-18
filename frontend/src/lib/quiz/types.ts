import type { Question } from '@/data/questions';

export type Answers = (number | undefined)[];

export interface Lifelines {
    skip: number;
    half: number;
}

export interface DraftProgress {
    index: number;
    selected: Answers;
    hearts: number;
    wild: Lifelines;
    savedAt: number;
}

export interface Draft extends DraftProgress {
    questions: Question[];
}

export interface Mistake {
    index: number;
    question: Question;
    chosen: number;
}

export type QuizStart = { status: 'started' | 'resumed'; draft: Draft } | { status: 'out-of-hearts' | 'empty' };
