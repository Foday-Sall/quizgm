/** Quiz sound effects (files in public/quiz/sounds). Muting is remembered per browser. */
import { readStored, writeStored } from '@/lib/storage';

const SOUNDS = {
    pop: '/quiz/sounds/pop.mp3',
    correct: '/quiz/sounds/correct_answer.mp3',
    wrong: '/quiz/sounds/wrong_answer.mp3',
    win: '/quiz/sounds/win.mp3',
    streak3: '/quiz/sounds/external/streak-3.mp3',
    streak6: '/quiz/sounds/external/streak-6.mp3',
    streak10: '/quiz/sounds/external/streak-10.mp3',
} as const;

export type SoundId = keyof typeof SOUNDS;

const MUTED_KEY = 'quizMuted';
const cache = new Map<SoundId, HTMLAudioElement>();

/** Sounds played on every answer: loaded as soon as a quiz opens, so they start instantly. */
const EARLY: SoundId[] = ['correct', 'wrong', 'pop'];

/** Loads one sound (once). The streak and win sounds are only downloaded when first needed. */
function load(id: SoundId): HTMLAudioElement {
    let audio = cache.get(id);
    if (!audio) {
        audio = new Audio(SOUNDS[id]);
        audio.preload = 'auto';
        cache.set(id, audio);
    }
    return audio;
}

export function preloadSounds() {
    EARLY.forEach(load);
}

export const isMuted = () => readStored(MUTED_KEY) === '1';
export const setMuted = (muted: boolean) => writeStored(MUTED_KEY, muted ? '1' : '0');

export function playSound(id: SoundId, volume = 0.3, playbackRate = 1) {
    if (isMuted()) return;
    const audio = load(id);
    try {
        audio.currentTime = 0;
        audio.volume = volume;
        audio.playbackRate = playbackRate;
        void audio.play().catch(() => {});
    } catch {
        /* autoplay blocked or unsupported: ignore */
    }
}
