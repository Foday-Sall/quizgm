import type { CSSProperties } from 'react';
import type { Question } from '@/data/questions';
import type { Answers } from '@/lib/quiz';
import type { DisplayQuestion } from '@/lib/quiz/display';
import { PAGE_SIZE, progressPage } from './progress-page';
import { hasReader, QuestionReader } from './question-reader';
import styles from './quiz-page.module.css';

interface Props {
    questions: Question[];
    index: number;
    selected: Answers;
    display: DisplayQuestion;
}

export function ProgressTrack({ questions, index, selected, display }: Props) {
    const page = progressPage(index, questions.length);
    const paged = questions.length > PAGE_SIZE;

    return (
        <div className={styles.gameProgWrap}>
            {(paged || hasReader(display)) && (
                <div className={`${styles.gameProgHeader} game-prog-header`}>
                    {paged && (
                        <div className={styles.gameProgRangeLabel}>
                            Questions {page.start + 1}–{page.end} of {questions.length}
                        </div>
                    )}
                    <QuestionReader key={index} display={display} />
                </div>
            )}
            <div className={styles.gameProgBar}>
                <div className={styles.gameProgLine} style={{ '--progress-width': `${page.percent}%` } as CSSProperties} />
                {questions.slice(page.start, page.end).map((question, offset) => {
                    const i = page.start + offset;
                    const state = selected[i] === undefined || question.answer === null ? '' : selected[i] === question.answer ? styles.correct : styles.wrong;
                    return (
                        <button
                            key={i}
                            className={`${styles.progNode} ${state} ${i === index ? styles.current : ''}`}
                            disabled={i > index && selected[i] === undefined}
                        >
                            {i + 1}
                        </button>
                    );
                })}
            </div>
        </div>
    );
}
