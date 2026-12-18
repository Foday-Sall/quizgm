import { BookOpen } from 'lucide-react';
import { useState } from 'react';
import { PassageReader } from '@/components/learn/quiz/passage-reader';
import type { DisplayQuestion } from '@/lib/quiz/display';

function buttonText(display: DisplayQuestion) {
    if (display.passage && display.fullDirections) return { title: 'Read passage and instructions', text: 'Read' };
    if (display.passage) return { title: 'Read passage', text: 'Read passage' };
    if (display.fullDirections) return { title: 'Read instructions', text: 'Read instructions' };
    return null;
}

export const hasReader = (display: DisplayQuestion) => Boolean(display.passage || display.fullDirections);

/** The "Read" button and the passage or instructions sheet it opens. */
export function QuestionReader({ display }: { display: DisplayQuestion }) {
    const [open, setOpen] = useState(false);
    const label = buttonText(display);
    if (!label) return null;

    return (
        <>
            <button
                className="question-reader-button"
                type="button"
                aria-label={label.title}
                title={label.title}
                onClick={() => setOpen(true)}
            >
                <BookOpen size={15} strokeWidth={2.4} aria-hidden="true" />
                <span className="reader-button-label">{label.text}</span>
            </button>
            {open &&
                (display.passage ? (
                    <PassageReader
                        kind="passage"
                        gapNumber={display.gapNumber}
                        passage={display.passage}
                        instructions={display.fullDirections}
                        onClose={() => setOpen(false)}
                    />
                ) : (
                    <PassageReader kind="instructions" instructions={display.fullDirections} onClose={() => setOpen(false)} />
                ))}
        </>
    );
}
