import { Star } from 'lucide-react';
import type { StreakToast as Toast } from './use-quiz-game';
import styles from './quiz-page.module.css';

export function StreakToast({ toast }: { toast: Toast }) {
    return (
        <div className={`${styles.engagementToast} ${styles.engagementMaster}`} role="status" aria-live="polite">
            <div className={styles.engagementBadge} aria-hidden="true">
                <Star size={18} fill="currentColor" />
            </div>
            <div className={styles.engagementCopy}>
                <strong>{toast.title}</strong>
                <span>{toast.run} correct answers in a row.</span>
                <small>Badge earned: {toast.run} correct run</small>
            </div>
        </div>
    );
}
