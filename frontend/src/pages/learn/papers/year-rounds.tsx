import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useToast } from '@/hooks/use-toast';
import { userMessage } from '@/lib/network';
import { loadPaper, paperLabel, type PaperSummary, type Round, type RoundSize, roundsOf, type YearRow } from '@/lib/papers';
import styles from './papers-page.module.css';
import { RoundCard } from './round-card';
import { RoundSizePicker } from './round-size-picker';
import { CARD, TEXT_BUTTON } from './styles';

interface Props {
    slug: string;
    row: YearRow;
    size: RoundSize;
    onSizeChange: (size: RoundSize) => void;
    onBack: () => void;
}

const roundKey = (paper: PaperSummary, round: Round) => `${paper.id}:${round.start}`;

export function YearRounds({ slug, row, size, onSizeChange, onBack }: Props) {
    const navigate = useNavigate();
    const toast = useToast();
    const [opening, setOpening] = useState<string | null>(null);
    const longestPaper = Math.max(...row.papers.map((paper) => paper.questions));

    const open = async (paper: PaperSummary, round: Round) => {
        setOpening(roundKey(paper, round));
        try {
            await loadPaper(slug, paper);
            const query = new URLSearchParams({ mode: 'past-paper', paper: String(paper.id), from: 'quiz' });
            if (size !== 'all') query.set('count', String(size));
            if (round.start > 1) query.set('start', String(round.start));
            navigate(`/learn/${slug}/quiz?${query.toString()}`);
        } catch (e) {
            toast.show(`${userMessage(e)} Tap the round to try again.`);
            setOpening(null);
        }
    };

    return (
        <section className={styles.fadeUp}>
            <div className="mb-5 flex items-center justify-between">
                <button type="button" onClick={onBack} className={TEXT_BUTTON}>
                    ← All years
                </button>
                <h2 className="text-2xl font-normal tabular-nums text-[#202124]">{row.year}</h2>
            </div>

            <div className={`${CARD} mb-5 p-4`}>
                <RoundSizePicker value={size} max={longestPaper} onChange={onSizeChange} />
            </div>

            {row.papers.map((paper, paperIndex) => {
                const rounds = roundsOf(paper.questions, size);
                return (
                    <div key={paper.id} className="mb-6">
                        {row.papers.length > 1 && (
                            <p className="mb-2 px-1 text-sm font-medium text-[#5f6368]">{paperLabel(paper, paperIndex)}</p>
                        )}
                        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
                            {rounds.map((round, index) => (
                                <RoundCard
                                    key={roundKey(paper, round)}
                                    round={round}
                                    index={index}
                                    isFullPaper={rounds.length === 1}
                                    opening={opening === roundKey(paper, round)}
                                    disabled={opening !== null}
                                    onOpen={() => void open(paper, round)}
                                />
                            ))}
                        </div>
                    </div>
                );
            })}
        </section>
    );
}
