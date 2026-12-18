import { ArrowLeft, BookOpen } from 'lucide-react';
import styles from './quiz-page.module.css';

export function NoQuestions({ backLabel, onBack }: { backLabel: string; onBack: () => void }) {
    return (
        <div className={styles.outOfHeartsScreen}>
            <div className={styles.oohCard}>
                <BookOpen className="size-10 text-[#4d80ff]" />
                <h2>No questions yet</h2>
                <p className={styles.oohSub}>Questions for this subject are coming soon.</p>
                <button className={styles.oohBack} onClick={onBack}>
                    <ArrowLeft className="size-4" /> {backLabel}
                </button>
            </div>
        </div>
    );
}
