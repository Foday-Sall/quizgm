import type { ExamSystem } from '@/data/subjects';

export interface Attempt {
    id: string;
    subject: string;
    topicId?: string;
    title: string;
    mode: 'topic' | 'past-paper' | 'practice';
    score: number;
    totalQuestions: number;
    completedAt: string;
}

export interface LearnState {
    hearts: number;
    /** When the next heart started refilling (ms), or null when hearts are full. */
    heartsRefillFrom: number | null;
    xp: number;
    streak: number;
    /** yyyy-mm-dd */
    lastPlayed: string | null;
    examSystem: ExamSystem;
    username: string;
    attempts: Attempt[];
    /** topicId -> best score % */
    completed: Record<string, number>;
}
