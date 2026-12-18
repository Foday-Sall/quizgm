import { Flame, Heart, Star } from 'lucide-react';
import signOutSvg from '@/assets/icons/signout.svg';
import { greeting } from '@/lib/format';
import type { LearnState } from '@/lib/progress';
import styles from '../learn-page.module.css';
import { StatPill } from './stat-pill';

export function LearnHeader({ name, state, onSignOut }: { name: string; state: LearnState; onSignOut: () => void }) {
    return (
        <header className="sticky top-0 z-50 flex items-center justify-between border-b border-[#eee6df] bg-[#fffcf8]/95 px-2 py-2 backdrop-blur-sm md:py-3">
            <div className="min-w-0">
                <p className="text-[11px] font-extrabold uppercase tracking-wider text-[#4a4a4a]">{greeting()},</p>
                <h1 className="truncate text-[18px] font-extrabold leading-tight text-[#24211f] md:text-[22px]">{name}</h1>
            </div>
            <div className="flex items-center gap-1 sm:gap-1.5 md:gap-3">
                {state.streak > 0 && (
                    <StatPill icon={Flame} value={state.streak} title={`${state.streak} day streak`} tone={styles.topStatStreak} />
                )}
                <StatPill icon={Heart} value={state.hearts} title={`${state.hearts} hearts`} tone={styles.topStatHearts} />
                <StatPill icon={Star} value={state.xp} title={`${state.xp} XP`} tone={styles.topStatXp} />
                <button
                    onClick={onSignOut}
                    aria-label="Sign out"
                    className="flex h-8 w-8 items-center justify-center rounded-xl border border-gray-200 bg-white shadow-sm transition-all hover:bg-gray-50 sm:h-9 sm:w-9 md:h-10 md:w-10"
                >
                    <img src={signOutSvg} alt="" aria-hidden="true" draggable={false} className="size-5 md:size-6" />
                </button>
            </div>
        </header>
    );
}
