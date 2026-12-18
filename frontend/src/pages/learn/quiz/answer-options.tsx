import type { Question } from '@/data/questions';
import { optionLetter } from '@/lib/format';
import { renderMathText } from '@/lib/math';
import { answerTextSize } from '@/lib/quiz/display';
import styles from './quiz-page.module.css';

const CORRECT = `${styles.correct} ${styles.shakeLeftRight} shake-left-right correct`;
const WRONG = `${styles.wrong} ${styles.vibrate} vibrate wrong`;

interface Props {
    question: Question;
    chosen: number | undefined;
    hidden: ReadonlySet<number>;
    onSelect: (choice: number) => void;
    disabled?: boolean;
}

export function AnswerOptions({ question, chosen, hidden, onSelect, disabled = false }: Props) {
    const answered = chosen !== undefined;

    const stateOf = (choice: number) => {
        if (hidden.has(choice)) return WRONG;
        if (!answered) return '';
        if (question.answer === null) return '';
        if (choice === question.answer) return CORRECT;
        return choice === chosen ? WRONG : '';
    };

    return (
        <div className={`${styles.gameAnswersGrid} game-answers-grid`}>
            {question.options.map((option, choice) => (
                <button
                    key={choice}
                    className={`${styles.answerBtn} answer-btn ${stateOf(choice)}`}
                    data-size={answerTextSize(option)}
                    disabled={answered || hidden.has(choice) || disabled}
                    onClick={() => onSelect(choice)}
                    aria-label={`Answer ${optionLetter(choice)}: ${option}`}
                >
                    <span className={styles.answerCircle} aria-hidden="true" />
                    <span className={`${styles.answerText} answer-text`} dangerouslySetInnerHTML={{ __html: renderMathText(option) }} />
                </button>
            ))}
        </div>
    );
}
