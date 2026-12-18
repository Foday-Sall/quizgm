import { Trophy, X } from 'lucide-react';
import { optionLetter } from '@/lib/format';
import type { Mistake } from '@/lib/quiz';
import { getDisplayQuestion } from '@/lib/quiz/display';
import styles from '../quiz-page.module.css';

export function MistakeReview({ mistakes, onClose }: { mistakes: Mistake[]; onClose: () => void }) {
    return (
        <>
            <div className={styles.aiResultHeading}>
                <div>
                    <span className={styles.aiResultKicker}>REVIEW MISTAKES</span>
                    <h2 className={styles.aiResultTitle}>Learn from this round</h2>
                </div>
                <button className={styles.aiResultClose} type="button" aria-label="Back to result summary" onClick={onClose}>
                    <X className="size-5" />
                </button>
            </div>
            <p className={styles.aiResultReviewIntro}>Here are the questions that need another look.</p>
            <div className={styles.aiMistakeList}>
                {mistakes.length ? (
                    mistakes.map(({ index, question, chosen }) => (
                        <article key={index} className={styles.aiMistakeItem}>
                            <div className={styles.aiMistakeNumber}>{index + 1}</div>
                            <div className={styles.aiMistakeBody}>
                                <p className={styles.aiMistakeQuestion}>{getDisplayQuestion(question).text}</p>
                                <div className={`${styles.aiAnswerRow} ${styles.aiAnswerWrong}`}>
                                    <span>Your answer</span>
                                    <strong>
                                        {optionLetter(chosen)}. {question.options[chosen]}
                                    </strong>
                                </div>
                                <div className={`${styles.aiAnswerRow} ${styles.aiAnswerCorrect}`}>
                                    <span>Correct answer</span>
                                    <strong>
                                        {optionLetter(question.answer!)}. {question.options[question.answer!]}
                                    </strong>
                                </div>
                            </div>
                        </article>
                    ))
                ) : (
                    <div className={styles.aiNoMistakes}>
                        <Trophy className="size-8" />
                        <strong>No incorrect answers to review.</strong>
                        <span>That was a clean round.</span>
                    </div>
                )}
            </div>
            <button className={styles.aiResultSecondary} type="button" onClick={onClose}>
                Back to summary
            </button>
        </>
    );
}
