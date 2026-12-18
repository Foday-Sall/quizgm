import { useMemo } from 'react';
import { LiquidTabsCard } from '@/components/learn/liquid-tabs/liquid-tabs-card';
import { SUBJECTS } from '@/data/subjects';
import { type LearnState, subjectProgress } from '@/lib/progress';
import { GambiaBadge } from './gambia-badge';
import styles from './home-tab.module.css';
import { learningTabs } from './learning-tabs';
import { SubjectGrid, SUBJECTS_SECTION_ID } from './subject-grid';
import { WelcomeCard } from './welcome-card';

interface Props {
    state: LearnState;
    name: string;
    checkHeartsBeforePlay: () => boolean;
}

export function HomeTab({ state, name, checkHeartsBeforePlay }: Props) {
    const progress = useMemo(
        () => new Map(SUBJECTS.map((subject) => [subject.slug as string, subjectProgress(state, subject.slug)])),
        [state],
    );
    const tabs = useMemo(() => learningTabs(state, progress), [state, progress]);

    const start = () => {
        if (checkHeartsBeforePlay()) document.getElementById(SUBJECTS_SECTION_ID)?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    };

    return (
        <div className={`${styles.root} contents`}>
            <div className="space-y-6">
                <GambiaBadge />
                <WelcomeCard firstName={name.split(' ')[0] || 'Student'} onStart={start} />
                <SubjectGrid progress={progress} />
                <LiquidTabsCard title="Your learning" subtitle="Your activity, progress and streak" tabs={tabs} />
            </div>
        </div>
    );
}
