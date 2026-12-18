import { ArrowLeft, Clock, Heart, Play } from 'lucide-react';
import { HeartBuddy } from '@/components/learn/mascots/heart-buddy';
import { HEART_REFILL_MS, MAX_HEARTS } from '@/lib/progress';
import styles from './out-of-hearts.module.css';

function formatCountdown(seconds: number) {
    const m = Math.floor(seconds / 60);
    const s = seconds % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
}

/**
 * Shown when the player has no hearts left: Hearty sleeps on the charger while the next heart refills.
 * The bar and the first heart slot fill up as the countdown runs; at zero the player can play again.
 */
export function OutOfHearts({
    countdown,
    hearts = 0,
    backLabel,
    onBack,
    onPlay,
}: {
    countdown: number;
    hearts?: number;
    backLabel: string;
    onBack: () => void;
    onPlay: () => void;
}) {
    const total = HEART_REFILL_MS / 1000;
    const ready = countdown <= 0;
    const progress = ready ? 1 : Math.min(1, Math.max(0, 1 - countdown / total));
    const percent = Math.round(progress * 100);

    return (
        <div className={styles.backdrop}>
            <section className={styles.card} role="dialog" aria-modal="true" aria-labelledby="ooh-title">
                <div className={styles.sky} aria-hidden="true">
                    <span className={styles.star} style={{ left: '14%', top: '22%' }} />
                    <span className={styles.star} style={{ left: '82%', top: '16%', animationDelay: '0.7s' }} />
                    <span className={styles.star} style={{ left: '70%', top: '58%', animationDelay: '1.4s' }} />
                    <span className={styles.moon} />
                </div>
                <div className={styles.buddy}>
                    <HeartBuddy mood={ready ? 'proud' : 'sleepy'} size={170} />
                </div>

                <h2 id="ooh-title" className={styles.title}>
                    {ready ? 'A heart is ready!' : 'Out of hearts!'}
                </h2>
                <p className={styles.sub}>{ready ? 'Hearty is awake and ready to play.' : 'Hearty is recharging. Take a short break.'}</p>

                <div className={styles.timer} aria-live="polite">
                    <Clock className={styles.timerIcon} aria-hidden="true" />
                    {ready ? (
                        <span>Ready now</span>
                    ) : (
                        <span>
                            Next heart in <strong>{formatCountdown(countdown)}</strong>
                        </span>
                    )}
                </div>

                <div
                    className={styles.bar}
                    role="progressbar"
                    aria-label="Next heart"
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={percent}
                >
                    <div className={styles.barFill} style={{ width: `${percent}%` }} />
                </div>

                <div className={styles.slots} aria-label={`${hearts} of ${MAX_HEARTS} hearts`}>
                    {Array.from({ length: MAX_HEARTS }, (_, i) => {
                        const fill = i < hearts ? 1 : i === hearts ? progress : 0;
                        return (
                            <span key={i} className={`${styles.slot} ${i === hearts && !ready ? styles.slotFilling : ''}`}>
                                <Heart className={styles.slotEmpty} aria-hidden="true" />
                                <span className={styles.slotFill} style={{ height: `${fill * 100}%` }}>
                                    <Heart className={styles.slotFull} fill="currentColor" aria-hidden="true" />
                                </span>
                            </span>
                        );
                    })}
                </div>

                <p className={styles.tip}>1 heart refills every 30 minutes. Reviewing your mistakes is a great way to use the break.</p>

                <div className={styles.actions}>
                    {ready && (
                        <button type="button" className={styles.primary} onClick={onPlay}>
                            <Play className="size-5" fill="currentColor" /> Play now
                        </button>
                    )}
                    <button type="button" className={ready ? styles.secondary : styles.primary} onClick={onBack}>
                        <ArrowLeft className="size-5" /> {backLabel}
                    </button>
                </div>
            </section>
        </div>
    );
}
