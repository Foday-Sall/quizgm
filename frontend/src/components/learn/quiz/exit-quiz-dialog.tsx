import { useState } from 'react';
import { HeartBuddy } from '@/components/learn/mascots/heart-buddy';
import styles from './exit-quiz-dialog.module.css';

const CLOSE_MS = 160;

/** Confirmation shown when a player leaves a quiz mid-round. */
export function ExitQuizDialog({ onStay, onExit }: { onStay: () => void; onExit: () => void }) {
    const [closing, setClosing] = useState<'stay' | 'exit' | null>(null);

    const close = (choice: 'stay' | 'exit') => {
        if (closing) return;
        setClosing(choice);
        window.setTimeout(choice === 'stay' ? onStay : onExit, CLOSE_MS);
    };

    return (
        <div className={`${styles.scrim} ${closing ? styles.scrimClosing : ''}`} role="presentation">
            <div
                className={`${styles.card} ${closing ? styles.cardClosing : ''}`}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="exit-quiz-title"
                aria-describedby="exit-quiz-body"
            >
                <HeartBuddy mood="determined" size={96} className={styles.buddy} />
                <h2 id="exit-quiz-title" className={styles.title}>
                    Leave this quiz?
                </h2>
                <p id="exit-quiz-body" className={styles.body}>
                    You've already used a heart on this quiz, and leaving now won't give it back.
                </p>
                <p className={styles.hint}>Wrong answers use hearts too. Hearts refill one every 30 minutes.</p>
                <div className={styles.actions}>
                    <button type="button" className={styles.primary} onClick={() => close('stay')}>
                        Keep playing
                    </button>
                    <button type="button" className={styles.secondary} onClick={() => close('exit')}>
                        Leave quiz
                    </button>
                </div>
            </div>
        </div>
    );
}
