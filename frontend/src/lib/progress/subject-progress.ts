import { topicsFor } from '@/data/subjects';
import { PASS_PERCENT } from './constants';
import type { LearnState } from './types';

/** Percent of a subject's topics passed. */
export function subjectProgress(s: LearnState, slug: string): number {
    const topics = topicsFor(slug);
    if (!topics.length) return 0;
    let passed = 0;
    for (const topic of topics) if ((s.completed[topic.id] ?? 0) >= PASS_PERCENT) passed++;
    return Math.round((passed / topics.length) * 100);
}
