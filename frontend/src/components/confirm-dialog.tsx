import { type ReactNode, useState } from 'react';
import styles from './confirm-dialog.module.css';

const CLOSE_MS = 160;

type Props = {
    title: string;
    body: string;
    confirmLabel: string;
    cancelLabel?: string;
    icon?: ReactNode;
    /** Use for actions that cannot be undone, such as deleting or signing out. */
    danger?: boolean;
    onConfirm: () => void;
    onCancel: () => void;
};

/** Asks the player to confirm before an action. Closes with a short animation, then calls the chosen handler. */
export function ConfirmDialog({ title, body, confirmLabel, cancelLabel = 'Cancel', icon, danger = false, onConfirm, onCancel }: Props) {
    const [closing, setClosing] = useState<'confirm' | 'cancel' | null>(null);

    const close = (choice: 'confirm' | 'cancel') => {
        if (closing) return;
        setClosing(choice);
        window.setTimeout(choice === 'confirm' ? onConfirm : onCancel, CLOSE_MS);
    };

    return (
        <div className={`${styles.scrim} ${closing ? styles.scrimClosing : ''}`} role="presentation" onClick={() => close('cancel')}>
            <div
                className={`${styles.card} ${closing ? styles.cardClosing : ''}`}
                role="alertdialog"
                aria-modal="true"
                aria-labelledby="confirm-dialog-title"
                aria-describedby="confirm-dialog-body"
                onClick={(event) => event.stopPropagation()}
            >
                {icon && <div className={styles.icon}>{icon}</div>}
                <h2 id="confirm-dialog-title" className={styles.title}>
                    {title}
                </h2>
                <p id="confirm-dialog-body" className={styles.body}>
                    {body}
                </p>
                <div className={styles.actions}>
                    <button type="button" className={`${styles.button} ${styles.cancel}`} onClick={() => close('cancel')}>
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        className={`${styles.button} ${danger ? styles.danger : styles.confirm}`}
                        onClick={() => close('confirm')}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}
