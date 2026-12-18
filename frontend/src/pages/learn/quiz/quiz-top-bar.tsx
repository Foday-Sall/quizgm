import { ArrowLeft, Heart, SkipForward } from 'lucide-react';
import type { Lifelines } from '@/lib/quiz';
import { Lifeline } from './lifeline';
import styles from './quiz-page.module.css';

interface Props {
    wild: Lifelines;
    hearts: number;
    canAct: boolean;
    onBack: () => void;
    onSkip: () => void;
    onHalve: () => void;
}

export function QuizTopBar({ wild, hearts, canAct, onBack, onSkip, onHalve }: Props) {
    return (
        <>
            <div className={styles.gameTopLeft}>
                <button className={styles.gameBtnSquare} onClick={onBack} aria-label="Back">
                    <ArrowLeft className="size-5" />
                </button>
            </div>
            <div className={styles.gameTopRight}>
                <div className={styles.gameLifelinesBox}>
                    <Lifeline label="Skip lifeline" count={wild.skip} usable={canAct && wild.skip > 0} onClick={onSkip}>
                        <SkipForward className="size-5" />
                    </Lifeline>
                    <Lifeline label="50/50 lifeline" count={wild.half} usable={canAct && wild.half > 0} onClick={onHalve}>
                        <span>50</span>
                    </Lifeline>
                    <div className={styles.gameLifelineWrap}>
                        <span className={`${styles.gameLifelineBtn} ${styles.livesDisplay}`}>
                            <Heart className="size-6" />
                        </span>
                        <span className={styles.gameBadge}>x{hearts}</span>
                    </div>
                </div>
            </div>
        </>
    );
}
