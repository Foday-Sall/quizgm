import { useId } from 'react';
import styles from './heart-buddy.module.css';

export type BuddyMood = 'sleepy' | 'cheer' | 'proud' | 'determined';

const HEART =
    'M120 190C52 146 26 110 30 78C34 48 62 34 86 38C102 41 114 52 120 64C126 52 138 41 154 38C178 34 206 48 210 78C214 110 188 146 120 190Z';
const INK = '#3a1410';

/** The mood that fits a quiz score, for the results screen. */
export function moodForScore(percent: number): BuddyMood {
    if (percent >= 80) return 'cheer';
    if (percent >= 60) return 'proud';
    return 'determined';
}

/**
 * Hearty, the Quiz GM heart mascot, drawn in SVG and animated with CSS.
 * sleepy: recharging while out of hearts. cheer: great score. proud: a pass. determined: keep practising.
 */
export function HeartBuddy({ mood, size = 160, className = '' }: { mood: BuddyMood; size?: number; className?: string }) {
    const uid = useId().replace(/:/g, '');
    const body = `hb-body-${uid}`;
    const gold = `hb-gold-${uid}`;
    const sleepy = mood === 'sleepy';

    return (
        <svg
            viewBox="0 -36 240 266"
            width={size}
            height={(size * 266) / 240}
            className={`${styles.buddy} ${className}`}
            role="img"
            aria-label={LABELS[mood]}
        >
            <defs>
                <radialGradient id={body} cx="0.35" cy="0.3" r="0.85">
                    <stop offset="0" stopColor={sleepy ? '#ffc2ad' : '#ff8a5c'} />
                    <stop offset="0.55" stopColor={sleepy ? '#ff9b7d' : '#ff5a24'} />
                    <stop offset="1" stopColor={sleepy ? '#f07a5c' : '#e63800'} />
                </radialGradient>
                <linearGradient id={gold} x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0" stopColor="#ffe27a" />
                    <stop offset="1" stopColor="#f5a800" />
                </linearGradient>
            </defs>

            {mood === 'cheer' && <Confetti />}
            {mood === 'proud' && <Sparkles />}
            {mood === 'determined' && <Bulb />}
            {sleepy && <Snores />}

            <ellipse
                className={mood === 'cheer' ? styles.shadowJump : styles.shadow}
                cx="120"
                cy="214"
                rx="62"
                ry="8"
                fill="#000"
                opacity="0.12"
            />

            <g className={mood === 'cheer' ? styles.jump : sleepy ? styles.breathe : styles.bob}>
                {/* legs */}
                <path d="M104 182q-2 16-12 20" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M136 182q2 16 12 20" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                <ellipse cx="88" cy="204" rx="11" ry="6" fill={INK} />
                <ellipse cx="152" cy="204" rx="11" ry="6" fill={INK} />

                <Arms mood={mood} gold={gold} />

                {/* body */}
                <path d={HEART} fill={`url(#${body})`} stroke={INK} strokeWidth="5" strokeLinejoin="round" />
                <path d="M62 66C70 54 84 50 94 54" stroke="#fff" strokeWidth="7" strokeLinecap="round" fill="none" opacity="0.55" />
                <circle cx="56" cy="80" r="4.5" fill="#fff" opacity="0.5" />

                {/* cheeks */}
                <ellipse cx="78" cy="122" rx="12" ry="7" fill="#ff2f6d" opacity="0.28" />
                <ellipse cx="162" cy="122" rx="12" ry="7" fill="#ff2f6d" opacity="0.28" />

                <Face mood={mood} />

                {mood === 'determined' && (
                    <g>
                        {/* book held in front */}
                        <path d="M78 150l42 8 42-8v30l-42 8-42-8z" fill="#4d80ff" stroke={INK} strokeWidth="4" strokeLinejoin="round" />
                        <path d="M84 154l36 7v26l-36-7zM156 154l-36 7v26l36-7z" fill="#fff" />
                        <path
                            d="M90 162l22 4M90 170l22 4M150 162l-22 4M150 170l-22 4"
                            stroke="#b7c6ff"
                            strokeWidth="2.5"
                            strokeLinecap="round"
                        />
                        <circle cx="76" cy="166" r="9" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
                        <circle cx="164" cy="166" r="9" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
                    </g>
                )}
            </g>

            {sleepy && <Charger />}
        </svg>
    );
}

const LABELS: Record<BuddyMood, string> = {
    sleepy: 'Hearty the heart is asleep, recharging',
    cheer: 'Hearty the heart jumps for joy holding a trophy',
    proud: 'Hearty the heart smiles and waves',
    determined: 'Hearty the heart studies a book with a bright idea',
};

function Face({ mood }: { mood: BuddyMood }) {
    if (mood === 'sleepy') {
        return (
            <g stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none">
                <path d="M88 104q10 7 20 0M132 104q10 7 20 0" />
                <ellipse cx="120" cy="132" rx="7" ry="8" fill={INK} stroke="none" className={styles.snoreMouth} />
            </g>
        );
    }
    if (mood === 'cheer') {
        return (
            <g>
                <path d="M86 106q12-14 24 0M130 106q12-14 24 0" stroke={INK} strokeWidth="5.5" strokeLinecap="round" fill="none" />
                <path d="M96 122q24 6 48 0q-4 30-24 30t-24-30z" fill={INK} />
                <path d="M106 142q14-9 28 0q-6 9-14 9t-14-9z" fill="#ff5d7a" />
            </g>
        );
    }
    const determined = mood === 'determined';
    return (
        <g>
            {determined && <path d="M84 84l22 7M156 84l-22 7" stroke={INK} strokeWidth="5" strokeLinecap="round" />}
            <g className={styles.blink}>
                <ellipse cx="98" cy="104" rx="8" ry="11" fill={INK} />
                <ellipse cx="142" cy="104" rx="8" ry="11" fill={INK} />
                <circle cx={determined ? 101 : 100} cy={determined ? 98 : 100} r="3.2" fill="#fff" />
                <circle cx={determined ? 145 : 144} cy={determined ? 98 : 100} r="3.2" fill="#fff" />
            </g>
            {determined ? (
                <path d="M106 128q14 9 28 0" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" />
            ) : (
                <path d="M98 124q22 22 44 0z" fill={INK} stroke={INK} strokeWidth="4" strokeLinejoin="round" />
            )}
            {determined && <path className={styles.sweat} d="M182 72q7 10 0 14q-7-4 0-14z" fill="#8fd3ff" stroke={INK} strokeWidth="2.5" />}
        </g>
    );
}

function Arms({ mood, gold }: { mood: BuddyMood; gold: string }) {
    if (mood === 'cheer') {
        return (
            <g>
                <path d="M48 104C30 80 40 34 84 2" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M192 104C210 80 200 34 156 2" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                {/* trophy raised overhead */}
                <g className={styles.trophy}>
                    <path
                        d="M96-30h48v14c0 16-10 26-24 26s-24-10-24-26z"
                        fill={`url(#${gold})`}
                        stroke={INK}
                        strokeWidth="4"
                        strokeLinejoin="round"
                    />
                    <path
                        d="M96-24h-10c0 10 6 16 14 16M144-24h10c0 10-6 16-14 16"
                        stroke={INK}
                        strokeWidth="4"
                        fill="none"
                        strokeLinecap="round"
                    />
                    <path d="M114 10h12v8h-12z" fill={`url(#${gold})`} stroke={INK} strokeWidth="3.5" />
                    <path d="M104 18h32v8h-32z" fill="#8a5a00" stroke={INK} strokeWidth="3.5" />
                    <path d="M108-22l4 8" stroke="#fff" strokeWidth="3" strokeLinecap="round" opacity="0.7" />
                </g>
                <circle cx="88" cy="0" r="10" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
                <circle cx="152" cy="0" r="10" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
            </g>
        );
    }
    if (mood === 'proud') {
        return (
            <g>
                <path d="M42 112C26 120 24 140 40 150" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                <circle cx="44" cy="152" r="9" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
                <g className={styles.wave}>
                    {/* waving hand */}
                    <path d="M198 108C214 98 220 80 214 62" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                    <circle cx="214" cy="54" r="12" fill="#ff6b3d" stroke={INK} strokeWidth="4" />
                    <path d="M203 46q-5-4-3-9" stroke={INK} strokeWidth="4" strokeLinecap="round" fill="none" />
                    <path
                        d="M226 38q6-4 10 0M230 50q6 0 8 4"
                        stroke={INK}
                        strokeWidth="3"
                        strokeLinecap="round"
                        fill="none"
                        opacity="0.6"
                    />
                </g>
            </g>
        );
    }
    if (mood === 'determined') {
        return (
            <g>
                <path d="M44 112C34 132 50 158 70 164" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
                <path d="M196 112C206 132 190 158 170 164" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
            </g>
        );
    }
    return (
        <g>
            <path d="M44 116C30 132 34 150 46 160" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
            <path d="M196 116C210 132 206 150 194 160" stroke={INK} strokeWidth="6" strokeLinecap="round" fill="none" />
            <circle cx="48" cy="162" r="9" fill="#ff8f70" stroke={INK} strokeWidth="4" />
            <circle cx="192" cy="162" r="9" fill="#ff8f70" stroke={INK} strokeWidth="4" />
        </g>
    );
}

function Confetti() {
    const bits = [
        [20, '#4d80ff', 0],
        [62, '#ffc531', 0.35],
        [96, '#2ec27e', 0.8],
        [150, '#ff4f8b', 0.2],
        [186, '#4d80ff', 0.6],
        [214, '#ffc531', 1],
        [44, '#ff4f8b', 1.3],
        [200, '#2ec27e', 1.6],
    ] as const;
    return (
        <g>
            {bits.map(([x, color, delay], i) => (
                <rect
                    key={i}
                    className={styles.confetti}
                    style={{ animationDelay: `${delay}s` }}
                    x={x}
                    y="-40"
                    width="8"
                    height="12"
                    rx="2"
                    fill={color}
                />
            ))}
        </g>
    );
}

function Sparkles() {
    const stars = [
        [38, 46, 0],
        [214, 120, 0.5],
        [30, 160, 1],
    ] as const;
    return (
        <g fill="#ffc531" stroke={INK} strokeWidth="2.5" strokeLinejoin="round">
            {stars.map(([x, y, delay], i) => (
                <path
                    key={i}
                    className={styles.twinkle}
                    style={{ animationDelay: `${delay}s` }}
                    transform={`translate(${x} ${y})`}
                    d="M0-12L3-3 12 0 3 3 0 12-3 3-12 0-3-3z"
                />
            ))}
        </g>
    );
}

function Bulb() {
    return (
        <g transform="translate(120 -26)">
            <circle className={styles.glow} cy="16" r="24" fill="#ffe27a" />
            <path
                d="M-12 16a12 12 0 1 1 24 0c0 6-5 9-6 15h-12c-1-6-6-9-6-15z"
                fill="#ffd23f"
                stroke={INK}
                strokeWidth="3.5"
                strokeLinejoin="round"
            />
            <path d="M-6 34h12M-5 39h10" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
            <path d="M-4 14l4 5 4-5" stroke="#b07a00" strokeWidth="2.5" fill="none" strokeLinecap="round" />
        </g>
    );
}

function Snores() {
    return (
        <g fill="#7a8bb5" fontFamily="'Nunito', system-ui, sans-serif" fontWeight="900">
            <text className={styles.z} x="168" y="52" fontSize="22">
                z
            </text>
            <text className={styles.z} style={{ animationDelay: '0.9s' }} x="186" y="40" fontSize="28">
                z
            </text>
            <text className={styles.z} style={{ animationDelay: '1.8s' }} x="204" y="26" fontSize="34">
                Z
            </text>
        </g>
    );
}

function Charger() {
    return (
        <g>
            <path d="M136 186C150 214 182 214 196 200" stroke={INK} strokeWidth="4" fill="none" strokeLinecap="round" />
            <rect x="192" y="182" width="36" height="24" rx="6" fill="#fff" stroke={INK} strokeWidth="4" />
            <rect x="228" y="189" width="5" height="10" rx="2" fill={INK} />
            <path
                className={styles.bolt}
                d="M213 186l-9 11h7l-3 9 10-12h-7z"
                fill="#ffc531"
                stroke={INK}
                strokeWidth="2"
                strokeLinejoin="round"
            />
        </g>
    );
}
