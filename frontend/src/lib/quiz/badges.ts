import { readJson, writeStored } from '@/lib/storage';

const BADGES_KEY = 'quizgm-earned-badges';

export function awardBadge(badge: string) {
    const earned = readJson<string[]>(BADGES_KEY) ?? [];
    if (!earned.includes(badge)) writeStored(BADGES_KEY, JSON.stringify([...earned, badge]));
}
