import { useState } from 'react';
import styles from './quiz-page.module.css';

export function ResumeNotice() {
    const [open, setOpen] = useState(true);
    if (!open) return null;
    return (
        <div className={styles.resumeNotice} role="status" aria-live="polite">
            <div>
                <strong>Progress restored</strong>
                <span>Continue where you left off. Your quiz is still in progress.</span>
            </div>
            <button type="button" aria-label="Dismiss progress restored message" onClick={() => setOpen(false)}>
                Got it
            </button>
        </div>
    );
}
