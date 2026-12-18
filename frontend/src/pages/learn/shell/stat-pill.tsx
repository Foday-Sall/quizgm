import type { LucideIcon } from 'lucide-react';
import styles from '../learn-page.module.css';

interface Props {
    icon: LucideIcon;
    value: number;
    title: string;
    tone: string;
}

export function StatPill({ icon: Icon, value, title, tone }: Props) {
    return (
        <div className={`${styles.topStat} ${tone}`} title={title}>
            <span className={styles.topStatIcon}>
                <Icon className="size-4 md:size-[18px]" fill="currentColor" />
            </span>
            <span className={styles.topStatValue}>{value}</span>
        </div>
    );
}
