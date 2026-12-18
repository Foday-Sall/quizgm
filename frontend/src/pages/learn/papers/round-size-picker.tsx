import { Minus, Plus } from 'lucide-react';
import type { RoundSize } from '@/lib/papers';
import styles from './papers-page.module.css';

const STEP_BUTTON =
    'grid size-10 shrink-0 place-items-center rounded-full border border-[#dadce0] text-[#1a73e8] transition hover:bg-[#e8f0fe] disabled:text-[#9aa0a6] disabled:hover:bg-transparent';

interface Props {
    value: RoundSize;
    max: number;
    onChange: (size: RoundSize) => void;
}

/** Any round size from 1 to the whole paper: drag the slider or step with − and +. */
export function RoundSizePicker({ value, max, onChange }: Props) {
    const shown = value === 'all' ? max : Math.min(value, max);
    const isWhole = shown >= max;
    const label = isWhole ? 'Whole paper' : `${shown} ${shown === 1 ? 'question' : 'questions'}`;
    const choose = (size: number) => onChange(size >= max ? 'all' : Math.max(1, size));

    return (
        <div>
            <div className="mb-2 flex items-baseline justify-between px-1">
                <label htmlFor="round-size" className="text-sm text-[#5f6368]">
                    Questions per round
                </label>
                <span className="text-base font-medium tabular-nums text-[#202124]">{label}</span>
            </div>
            <div className="flex items-center gap-2">
                <button
                    type="button"
                    aria-label="One fewer question"
                    disabled={shown <= 1}
                    onClick={() => choose(shown - 1)}
                    className={STEP_BUTTON}
                >
                    <Minus className="size-5" />
                </button>
                <input
                    id="round-size"
                    type="range"
                    min={1}
                    max={max}
                    step={1}
                    value={shown}
                    onChange={(e) => choose(Number(e.target.value))}
                    className={styles.slider}
                    aria-valuetext={label}
                />
                <button
                    type="button"
                    aria-label="One more question"
                    disabled={isWhole}
                    onClick={() => choose(shown + 1)}
                    className={STEP_BUTTON}
                >
                    <Plus className="size-5" />
                </button>
            </div>
            <div className="mt-1 flex justify-between px-12 text-xs text-[#80868b]" aria-hidden="true">
                <span>1</span>
                <span>Whole paper</span>
            </div>
        </div>
    );
}
