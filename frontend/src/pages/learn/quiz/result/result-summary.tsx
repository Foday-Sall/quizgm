import { ArrowLeft, BookOpen, Share2 } from 'lucide-react';
import type { CSSProperties } from 'react';
import { HeartBuddy, moodForScore } from '@/components/learn/mascots/heart-buddy';
import { capitalize } from '@/lib/format';
import { PASS_PERCENT } from '@/lib/progress';
import { resultTitle } from '@/lib/quiz';
import type { QuizResult } from '../use-quiz-game';
import styles from '../quiz-page.module.css';

export interface SummaryProps {
    result: QuizResult;
    mistakeCount: number;
    subject: string;
    isPastPaper: boolean;
    backLabel: string;
    onReview: () => void;
    onRestart: () => void;
    onShare: () => void;
    onBack: () => void;
}

export function ResultSummary({
    result,
    mistakeCount,
    subject,
    isPastPaper,
    backLabel,
    onReview,
    onRestart,
    onShare,
    onBack,
}: SummaryProps) {
    return (
        <>
            <div className={styles.aiResultHeading}>
                <div>
                    <span className={styles.aiResultKicker}>QUIZ COMPLETE</span>
                    <h2 className={styles.aiResultTitle}>{resultTitle(result.accuracy, PASS_PERCENT)}</h2>
                    <p className={styles.aiResultTopic}>
                        {capitalize(subject)}
                        {isPastPaper ? ' · Past paper' : ' practice session'}
                    </p>
                </div>
                <HeartBuddy mood={moodForScore(result.accuracy)} size={112} className={styles.aiResultBuddy} />
            </div>
            <div className={styles.aiScoreLayout}>
                <div
                    className={styles.aiScoreRing}
                    style={{ '--score': `${result.accuracy}%` } as CSSProperties}
                    role="img"
                    aria-label={`Score ${result.accuracy} percent`}
                >
                    <div className={styles.aiScoreRingInner}>
                        <strong>{result.accuracy}%</strong>
                        <span>score</span>
                    </div>
                </div>
                <div className={styles.aiScoreCopy}>
                    <strong>
                        {result.score} of {result.total} correct
                    </strong>
                    <span>
                        {result.total === 0
                            ? `None of the ${result.ungraded} questions had a supplied answer key, so this paper could not be scored.`
                            : result.passed
                              ? 'Your answers are saved and ready to review.'
                              : 'Your answers are saved. Every mistake is a clue.'}
                    </span>
                    {result.ungraded > 0 && result.total > 0 && (
                        <span>{result.ungraded} question{result.ungraded === 1 ? '' : 's'} had no supplied answer key and were excluded from scoring.</span>
                    )}
                </div>
            </div>
            <div className={styles.aiResultStats} aria-label="Quiz performance">
                <div>
                    <strong>{result.score}</strong>
                    <span>Correct</span>
                </div>
                <div>
                    <strong>{mistakeCount}</strong>
                    <span>To review</span>
                </div>
                <div>
                    <strong>{result.xpEarned}</strong>
                    <span>XP earned</span>
                </div>
            </div>
            <div className={styles.aiResultActions}>
                <button className={styles.aiResultPrimary} type="button" onClick={onReview}>
                    <BookOpen className="size-5" /> Review mistakes
                </button>
                <button className={styles.aiResultSecondary} type="button" onClick={onRestart}>
                    Play again
                </button>
                <div className={styles.aiResultUtilityActions}>
                    <button className={styles.aiResultUtilityButton} type="button" onClick={onShare} aria-label="Share quiz result">
                        <Share2 className="size-4" /> <span>Share result</span>
                    </button>
                    <button className={styles.aiResultUtilityButton} type="button" onClick={onBack} aria-label={backLabel}>
                        <ArrowLeft className="size-4" /> <span>{backLabel}</span>
                    </button>
                </div>
            </div>
        </>
    );
}
