import { Image as ImageIcon, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import styles from './question-diagram.module.css';

/** A question's diagram: a thumbnail inside the question box that opens full size. */
export function QuestionDiagram({ imageUrl, questionNumber }: { imageUrl: string; questionNumber?: string }) {
    const [open, setOpen] = useState(false);

    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [open]);

    return (
        <>
            <button
                type="button"
                className={styles.icon}
                onClick={() => setOpen(true)}
                aria-label="View question diagram"
                title="View diagram"
                aria-haspopup="dialog"
            >
                <ImageIcon size={18} aria-hidden="true" />
                <span>Diagram</span>
            </button>

            {open && (
                <div className={styles.backdrop} role="presentation" onClick={(e) => e.target === e.currentTarget && setOpen(false)}>
                    <section className={styles.dialog} role="dialog" aria-modal="true" aria-label="Question diagram">
                        <header className={styles.header}>
                            <strong>Question {questionNumber ?? ''} · Diagram</strong>
                            <button type="button" className={styles.close} onClick={() => setOpen(false)} aria-label="Close diagram">
                                <X size={20} aria-hidden="true" />
                            </button>
                        </header>
                        <div className={styles.body}>
                            <img src={imageUrl} alt="Question diagram, full size" />
                        </div>
                    </section>
                </div>
            )}
        </>
    );
}
