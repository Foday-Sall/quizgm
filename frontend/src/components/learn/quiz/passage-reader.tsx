/** Full-screen passage / original-instructions reader, ported from the original Quiz app. */
import { X } from 'lucide-react';
import { useEffect } from 'react';
import { renderMathText } from '@/lib/math';

interface PassageReaderProps {
    kind: 'passage' | 'instructions';
    gapNumber?: string;
    passage?: string;
    instructions?: string;
    onClose: () => void;
}

export function PassageReader({ kind, gapNumber, passage, instructions, onClose }: PassageReaderProps) {
    useEffect(() => {
        const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
    }, [onClose]);

    const isPassage = kind === 'passage';
    const titleId = `${kind}-reader-title`;

    return (
        <div
            className="passage-reader-backdrop"
            role="presentation"
            onClick={(e) => e.target === e.currentTarget && onClose()}
        >
            <section
                className={`passage-reader${isPassage ? '' : ' instructions-reader'}`}
                role="dialog"
                aria-modal="true"
                aria-labelledby={titleId}
            >
                <header className="passage-reader-header">
                    <div>
                        <span>{isPassage ? 'Reading passage' : 'Question instructions'}</span>
                        <strong id={titleId}>{isPassage ? `Gap ${gapNumber ?? ''}` : 'Original wording'}</strong>
                    </div>
                    <button className="passage-reader-close" type="button" aria-label={isPassage ? 'Close passage' : 'Close instructions'} onClick={onClose}>
                        <X size={20} aria-hidden="true" />
                    </button>
                </header>
                {isPassage && instructions && (
                    <div className="reader-instruction-block">
                        <span>Official instructions</span>
                        <p>{instructions}</p>
                    </div>
                )}
                {isPassage ? (
                    <div
                        className="passage-reader-text"
                        // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- text is escaped by renderMathText first
                        dangerouslySetInnerHTML={{ __html: renderMathText(passage) }}
                    />
                ) : (
                    <div className="passage-reader-text">{instructions}</div>
                )}
                <button className="passage-reader-done" type="button" onClick={onClose}>
                    {isPassage ? `Back to Gap ${gapNumber ?? ''}` : 'Back to question'}
                </button>
            </section>
        </div>
    );
}
