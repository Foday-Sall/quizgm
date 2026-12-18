import { useMemo, useState } from 'react';
import type { Question } from '@/data/questions';
import { type Answers, findMistakes } from '@/lib/quiz';
import styles from '../quiz-page.module.css';
import { MistakeReview } from './mistake-review';
import { ResultSummary, type SummaryProps } from './result-summary';

interface Props extends Omit<SummaryProps, 'mistakeCount' | 'onReview'> {
    questions: Question[];
    selected: Answers;
}

export function QuizResultDialog({ questions, selected, ...summary }: Props) {
    const [reviewing, setReviewing] = useState(false);
    const mistakes = useMemo(() => findMistakes(questions, selected), [questions, selected]);

    return (
        <dialog open className={styles.goModal}>
            <div className={`${styles.goModalContent} ${styles.aiResultContent}`}>
                {reviewing ? (
                    <MistakeReview mistakes={mistakes} onClose={() => setReviewing(false)} />
                ) : (
                    <ResultSummary {...summary} mistakeCount={mistakes.length} onReview={() => setReviewing(true)} />
                )}
            </div>
        </dialog>
    );
}
