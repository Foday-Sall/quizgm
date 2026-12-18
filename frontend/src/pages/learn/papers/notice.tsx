import { CARD, GHOST_BUTTON, PRIMARY_BUTTON } from './styles';

export function Notice({ text, onBack, onRetry }: { text: string; onBack: () => void; onRetry?: () => void }) {
    return (
        <section className={`${CARD} p-8 text-center`} role="alert">
            <p className="text-sm text-[#5f6368]">{text}</p>
            <div className="mt-5 flex items-center justify-center gap-3">
                {onRetry && (
                    <button type="button" onClick={onRetry} className={PRIMARY_BUTTON}>
                        Try again
                    </button>
                )}
                <button type="button" onClick={onBack} className={GHOST_BUTTON}>
                    Back
                </button>
            </div>
        </section>
    );
}
