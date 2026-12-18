import type { Round } from '@/lib/papers';
import styles from './papers-page.module.css';
import { CARD, HOVER_CARD, staggered } from './styles';

interface Props {
    round: Round;
    index: number;
    isFullPaper: boolean;
    opening: boolean;
    disabled: boolean;
    onOpen: () => void;
}

export function RoundCard({ round, index, isFullPaper, opening, disabled, onOpen }: Props) {
    const length = round.end - round.start + 1;
    return (
        <button
            type="button"
            disabled={disabled}
            onClick={onOpen}
            style={staggered(index)}
            className={`${CARD} ${HOVER_CARD} ${styles.cardIn} relative flex flex-col items-start gap-1 p-4 text-left`}
        >
            <span className="text-xs font-medium uppercase tracking-wide text-[#5f6368]">
                {isFullPaper ? 'Full paper' : `Round ${index + 1}`}
            </span>
            <span className="text-lg font-medium text-[#202124]">
                {isFullPaper ? `${length} questions` : `Q${round.start}–${round.end}`}
            </span>
            {!isFullPaper && <span className="text-sm text-[#5f6368]">{length} questions</span>}
            {opening && <span className={`${styles.spinner} absolute top-4 right-4`} aria-label="Opening" />}
        </button>
    );
}
