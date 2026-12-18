import type { CSSProperties } from 'react';
import styles from './streak-screen.module.css';

const COLORS = ['#f5a814', '#ff9d4d', '#ffcf67', '#e77c4f', '#ffd97a', '#ffb36b'];
const CONFETTI = Array.from({ length: 30 }, (_, i) => ({
    x: (((i * 53) % 100) / 100) * 220 - 110,
    y: 80 + ((i * 31) % 70),
    end: (((i * 37) % 100) / 100) * 300 - 150,
    size: 5 + ((i * 29) % 5),
    color: COLORS[i % 6],
    delay: 0.25 + ((i * 17) % 12) * 0.035,
    strip: i % 3 === 0,
}));

/** Celebrates a growing daily streak, with a flame and a burst of confetti. */
export function StreakScreen({ streak, onNext }: { streak: number; onNext: () => void }) {
    return (
        <div className={styles.streakScreen} role="dialog" aria-modal="true" aria-labelledby="streak-title">
            <div className={styles.streakBg} aria-hidden="true" />
            <div className={styles.streakConfetti} aria-hidden="true">
                {CONFETTI.map((p, i) => (
                    <span
                        key={i}
                        className={p.strip ? styles.strip : undefined}
                        style={
                            {
                                '--x': `${p.x}px`,
                                '--y': `${p.y}px`,
                                '--end': `${p.end}px`,
                                '--size': `${p.size}px`,
                                '--color': p.color,
                                '--delay': `${p.delay}s`,
                            } as CSSProperties
                        }
                    />
                ))}
            </div>

            <div className={styles.streakStage}>
                <div className={styles.flameWrap} aria-hidden="true">
                    <div className={styles.flameHalo} />
                    <svg viewBox="0 0 24 24" className={styles.flameSvg}>
                        <defs>
                            <linearGradient id="streak-flame-core" x1="12" y1="9" x2="12" y2="21" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#ff9a3d" />
                                <stop offset="1" stopColor="#e64a12" />
                            </linearGradient>
                            <linearGradient id="streak-flame-shell" x1="12" y1="1" x2="12" y2="22" gradientUnits="userSpaceOnUse">
                                <stop stopColor="#ffd27a" />
                                <stop offset="1" stopColor="#f0782e" />
                            </linearGradient>
                        </defs>
                        <path
                            className={styles.flameShell}
                            d="M12.35 1.18c.28.04.53.25 1.03.66 1.16.98 2.31 2.03 3.36 3.18 1.03 1.14 2.08 2.45 2.88 3.87.8 1.41 1.38 2.98 1.38 4.57C21 18.96 16.3 22 12.01 22 7.71 22 3 18.96 3 13.45c0-1.8.31-3.64.64-5.45.16-.85.23-1.28.45-1.5.19-.19.45-.3.72-.29.31 0 .66.25 1.37.76l2.02 1.43 2.8-5.99c.28-.61.43-.92.66-1.07.2-.13.46-.19.7-.16Z"
                            fill="url(#streak-flame-shell)"
                        />
                        <path
                            className={styles.flameCore}
                            d="M7 16.5C7 14 10.33 9 12 9s5 5 5 7.5C17 19 14.76 21 12 21s-5-2-5-4.5Z"
                            fill="url(#streak-flame-core)"
                        />
                        <path
                            d="M12.25 2c1.2 1 2.56 2.31 3.94 3.86 1.01 1.12 2.02 2.4 2.78 3.73.76 1.35 1.28 2.79 1.28 4.2 0 4.98-4.25 7.75-8.25 7.75 4.29 0 9-3.04 9-8.55 0-1.59-.58-3.16-1.38-4.57-.8-1.42-1.85-2.73-2.88-3.87-1.05-1.15-2.2-2.2-3.36-3.18-.5-.41-.75-.62-1.03-.66-.02 0-.06-.01-.1-.01Z"
                            fill="rgba(255,255,255,.56)"
                        />
                    </svg>
                </div>

                <div className={styles.streakNumber} id="streak-title">
                    {streak}
                </div>
                <div className={styles.streakCaption}>day streak</div>

                <div className={styles.streakRule} role="status">
                    <span>How to grow your streak</span>
                    <p>Complete at least one quiz on a new day. Your streak increases once per day.</p>
                    <small>Miss a full day and the next quiz starts a new streak.</small>
                </div>

                <div className={styles.streakStats}>
                    <div className={styles.streakStat}>
                        <b>{streak}</b>
                        <span>Current streak</span>
                    </div>
                    <div className={styles.streakDivider} aria-hidden="true" />
                    <div className={styles.streakStat}>
                        <b>+1</b>
                        <span>Next learning day</span>
                    </div>
                </div>
            </div>

            <div className={styles.streakFooter}>
                <button type="button" className={styles.streakButton} onClick={onNext}>
                    Keep it going
                </button>
            </div>
        </div>
    );
}
