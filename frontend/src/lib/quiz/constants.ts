import type { SoundId } from '@/lib/sounds';
import type { Lifelines } from './types';

export const QUESTION_COUNT = 8;

export const freshLifelines = (): Lifelines => ({ skip: 2, half: 2 });

interface Milestone {
    sound: SoundId;
    volume: number;
    titles: string[];
}

export const STREAK_MILESTONES: Readonly<Record<number, Milestone>> = {
    3: { sound: 'streak3', volume: 0.28, titles: ['Master streak!', 'Nice run!', 'Three in a row!'] },
    6: { sound: 'streak6', volume: 0.28, titles: ['On fire!', 'Brilliant run!', 'Six straight!'] },
    10: { sound: 'streak10', volume: 0.34, titles: ['Legendary run!', 'Quiz champion!', 'Ten straight!'] },
};
