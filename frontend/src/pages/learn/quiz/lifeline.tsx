import type { ReactNode } from 'react';
import styles from './quiz-page.module.css';

interface Props {
    label: string;
    count: number;
    usable: boolean;
    onClick: () => void;
    children: ReactNode;
}

export function Lifeline({ label, count, usable, onClick, children }: Props) {
    return (
        <div className={styles.gameLifelineWrap}>
            <button
                className={`${styles.gameLifelineBtn} ${usable ? styles.active : ''}`}
                onClick={onClick}
                disabled={!usable}
                aria-label={label}
            >
                {children}
            </button>
            <span className={styles.gameBadge}>x{count}</span>
        </div>
    );
}
