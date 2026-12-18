import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ToastContext } from '@/lib/toast-context';
import styles from './toast.module.css';

type Toast = { id: number; message: string };

/** Short, dismissing messages at the bottom of the screen, in the Material snackbar style. */
export function ToastProvider({ children }: { children: ReactNode }) {
    const [toasts, setToasts] = useState<Toast[]>([]);
    const nextId = useRef(1);

    const show = useCallback((message: string) => {
        const id = nextId.current++;
        setToasts((current) => [...current.slice(-2), { id, message }]);
        window.setTimeout(() => setToasts((current) => current.filter((toast) => toast.id !== id)), 4000);
    }, []);

    const api = useMemo(() => ({ show }), [show]);

    // Messages from outside React (for example lib/auth), shown the same way.
    useEffect(() => {
        const onGlobalToast = (event: Event) => show((event as CustomEvent<string>).detail);
        window.addEventListener('quizgm:toast', onGlobalToast);
        return () => window.removeEventListener('quizgm:toast', onGlobalToast);
    }, [show]);

    return (
        <ToastContext.Provider value={api}>
            {children}
            <div className={styles.stack} aria-live="polite">
                {toasts.map((toast) => (
                    <div key={toast.id} role="status" className={styles.toast}>
                        {toast.message}
                    </div>
                ))}
            </div>
        </ToastContext.Provider>
    );
}
