import { useState } from 'react';
import styles from './confetti.module.css';

const COLORS = ['#f44336', '#e91e63', '#9c27b0', '#3f51b5', '#2196f3', '#009688', '#4caf50', '#ffeb3b', '#ff9800', '#ff5722'];

function makePieces() {
    return Array.from({ length: 80 }, (_, i) => ({
        left: `${Math.random() * 100}%`,
        background: COLORS[Math.floor(Math.random() * COLORS.length)],
        width: Math.random() * 8 + 4,
        height: Math.random() * 8 + 4,
        animationDelay: `${Math.random() * 2}s`,
        animationDuration: `${Math.random() * 2 + 2}s`,
        borderRadius: i % 2 ? '50%' : '2px',
    }));
}

/** Falling confetti shown when a quiz is passed. Pieces are randomised once per mount. */
export function Confetti() {
    const [pieces] = useState(makePieces);
    return (
        <div className={styles.confettiContainer}>
            {pieces.map((style, i) => (
                <div key={i} className={styles.confettiPiece} style={style} />
            ))}
        </div>
    );
}
