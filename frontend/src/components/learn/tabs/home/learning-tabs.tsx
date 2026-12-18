import { BarChart3, Clock, FileText, Flame, Heart, Trophy } from 'lucide-react';
import type { CardRow, CardTab } from '@/components/learn/liquid-tabs/liquid-tabs-card';
import { subjectInfo, SUBJECTS } from '@/data/subjects';
import { pctOf, relativeTime } from '@/lib/format';
import { type LearnState, MAX_HEARTS, nextHeartInSeconds, PASS_PERCENT } from '@/lib/progress';

const RECENT_ATTEMPTS = 20;
const ICON_TILE = { background: '#ffffff', border: '1px solid #eee6df' };

const formatCountdown = (seconds: number) => `${Math.floor(seconds / 60)}:${String(seconds % 60).padStart(2, '0')}`;

function activityRows(state: LearnState): CardRow[] {
    return state.attempts.slice(0, RECENT_ATTEMPTS).map((attempt) => {
        const pct = pctOf(attempt.score, attempt.totalQuestions);
        const subject = subjectInfo(attempt.subject);
        const passed = pct >= PASS_PERCENT;
        return {
            id: attempt.id,
            icon: attempt.mode === 'past-paper' ? FileText : subject.icon,
            iconStyle: ICON_TILE,
            title: `${subject.name} · ${passed ? 'Passed' : 'Failed'}`,
            body: `${attempt.score}/${attempt.totalQuestions} correct · ${relativeTime(attempt.completedAt)}`,
            trailing: <span className={passed ? 'text-emerald-600' : 'text-red-500'}>{pct}%</span>,
        };
    });
}

function progressRows(progress: ReadonlyMap<string, number>): CardRow[] {
    return SUBJECTS.map((subject) => {
        const pct = progress.get(subject.slug) ?? 0;
        return {
            id: subject.slug,
            icon: subject.icon,
            iconStyle: ICON_TILE,
            title: subject.name,
            body: pct > 0 ? `${pct}% complete` : 'Not started',
            trailing: `${pct}%`,
        };
    });
}

function streakRows(state: LearnState): CardRow[] {
    return [
        {
            id: 'streak',
            icon: Flame,
            iconStyle: { background: '#ff3e00', color: '#ffffff' },
            title: `${state.streak}-day streak`,
            body: state.lastPlayed ? 'Play a quiz on a new day to keep it going' : 'Finish a quiz to start your streak',
            trailing: `${state.streak}`,
        },
        {
            id: 'hearts',
            icon: Heart,
            iconStyle: { background: '#fde7ec', color: '#e11d48' },
            title: `${state.hearts} of ${MAX_HEARTS} hearts`,
            body: state.hearts < MAX_HEARTS ? `Next heart in ${formatCountdown(nextHeartInSeconds(state))}` : 'Full. Keep playing.',
            trailing: `${state.hearts}/${MAX_HEARTS}`,
        },
        {
            id: 'xp',
            icon: Trophy,
            iconStyle: { background: '#fff4d6', color: '#b45309' },
            title: `${state.xp} XP`,
            body: 'Every correct answer adds XP',
        },
    ];
}

/** Tabs for the "Your learning" card: recent results, subject progress, and streak and hearts. */
export function learningTabs(state: LearnState, progress: ReadonlyMap<string, number>): CardTab[] {
    return [
        { id: 'activity', label: 'Activity', icon: Clock, rows: activityRows(state), empty: 'Your quiz results will show here.' },
        { id: 'progress', label: 'Progress', icon: BarChart3, rows: progressRows(progress) },
        { id: 'streak', label: 'Streak', icon: Flame, rows: streakRows(state) },
    ];
}
