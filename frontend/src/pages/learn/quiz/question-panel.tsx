import type { ReactNode } from 'react';
import { QuestionDiagram } from '@/components/learn/quiz/question-diagram';
import type { Question } from '@/data/questions';
import { renderMathText } from '@/lib/math';
import { type DisplayQuestion, questionTextSize, renderQuestionText } from '@/lib/quiz/display';
import styles from './quiz-page.module.css';

interface Props {
    question: Question;
    display: DisplayQuestion;
    children: ReactNode;
}

/** The question itself: reading passage (wide screens), diagram, text, then the answer options. */
export function QuestionPanel({ question, display, children }: Props) {
    return (
        <div className={`${styles.questionContentLayout} question-content-layout${display.passage ? ' cloze-question-layout' : ''}`}>
            {display.passage && (
                <div className="cloze-desktop-passage" aria-label="Reading passage">
                    <div className="cloze-panel-heading">
                        <span>Reading passage</span>
                        <strong>Gap {display.gapNumber}</strong>
                    </div>
                    <div
                        className="cloze-desktop-passage-text"
                        // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- text is escaped by renderMathText first
                        dangerouslySetInnerHTML={{ __html: renderMathText(display.passage) }}
                    />
                </div>
            )}
            <div className={`${styles.clozeQuestionColumn} cloze-question-column`}>
                <div className={`${styles.gameQBox} game-q-box`} data-size={questionTextSize(display.text)}>
                    {question.imageUrl && <QuestionDiagram imageUrl={question.imageUrl} questionNumber={question.questionNumber} />}
                    {display.gapNumber && <div className="cloze-gap-label">Gap {display.gapNumber}</div>}
                    <div
                        className={styles.questionText}
                        // nosemgrep: typescript.react.security.audit.react-dangerouslysetinnerhtml.react-dangerouslysetinnerhtml -- text is escaped by renderMathText first
                        dangerouslySetInnerHTML={{ __html: renderQuestionText(display.text) }}
                    />
                </div>
                {children}
            </div>
        </div>
    );
}
