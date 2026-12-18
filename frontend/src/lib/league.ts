import { currentUser } from '@/lib/auth';
import { LearnState } from '@/lib/progress';

export const NAMES = [
    'awa_j',
    'lamin.c',
    'fatou_bah',
    'ousman',
    'isatou_n',
    'modou_t',
    'mariama',
    'ebrima_c',
    'binta_s',
    'alieu_j',
    'kaddy',
    'saikou',
];

export interface LeagueEntry {
    userId: string;
    username: string;
    totalXp: number;
    rank: number;
}

export function leaderboard(s: LearnState) {
    const me = currentUser();
    const rows = NAMES.map((n, i) => ({ userId: n, username: n, totalXp: 1480 - i * 115 }));
    rows.push({ userId: 'me', username: s.username || (me?.name ?? 'you').split(' ')[0].toLowerCase(), totalXp: s.xp });
    const ranked: LeagueEntry[] = rows.sort((a, b) => b.totalXp - a.totalXp).map((r, i) => ({ ...r, rank: i + 1 }));
    return { top: ranked.slice(0, 10), myRank: ranked.find((r) => r.userId === 'me')!.rank };
}
