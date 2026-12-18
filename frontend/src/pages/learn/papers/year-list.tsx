import { Check, Search, Shuffle, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { filterYears, type YearRow } from '@/lib/papers';
import styles from './papers-page.module.css';
import { CARD, HOVER_CARD, staggered, TEXT_BUTTON } from './styles';

interface Props {
    years: YearRow[];
    onPick: (year: number) => void;
    onBack: () => void;
}

export function YearList({ years, onPick, onBack }: Props) {
    const [query, setQuery] = useState('');
    const [oldestFirst, setOldestFirst] = useState(false);

    const visible = useMemo(() => {
        const matches = filterYears(years, query);
        return oldestFirst ? [...matches].reverse() : matches;
    }, [years, query, oldestFirst]);

    const surprise = () => onPick(years[Math.floor(Math.random() * years.length)].year);

    return (
        <section className={styles.fadeUp}>
            <div className="mb-3 flex items-center justify-between">
                <h2 className="text-base font-medium text-[#202124]">Choose a year</h2>
                <button type="button" onClick={onBack} className={TEXT_BUTTON}>
                    Paper type
                </button>
            </div>

            <label className={styles.search}>
                <Search className="size-5 shrink-0 text-[#5f6368]" aria-hidden="true" />
                <input
                    type="search"
                    inputMode="search"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="Search papers, e.g. 2019"
                    aria-label="Search past papers"
                />
                {query && (
                    <button type="button" aria-label="Clear search" onClick={() => setQuery('')} className={styles.clear}>
                        <X className="size-4" />
                    </button>
                )}
            </label>

            <div className="mt-3 flex flex-wrap items-center gap-2">
                {[false, true].map((oldest) => (
                    <button
                        key={String(oldest)}
                        type="button"
                        aria-pressed={oldestFirst === oldest}
                        onClick={() => setOldestFirst(oldest)}
                        className={`${styles.chip} ${oldestFirst === oldest ? styles.chipOn : ''}`}
                    >
                        {oldestFirst === oldest && <Check className="size-4" aria-hidden="true" />}
                        {oldest ? 'Oldest first' : 'Newest first'}
                    </button>
                ))}
                <button type="button" onClick={surprise} className={styles.chip}>
                    <Shuffle className="size-4" aria-hidden="true" /> Surprise me
                </button>
            </div>

            {visible.length === 0 ? (
                <div className={`${CARD} mt-4 p-8 text-center`}>
                    <p className="text-sm text-[#5f6368]">No papers match “{query}”.</p>
                    <button type="button" onClick={() => setQuery('')} className={`${TEXT_BUTTON} mt-3`}>
                        Clear search
                    </button>
                </div>
            ) : (
                <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3">
                    {visible.map((row, index) => (
                        <button
                            key={row.year}
                            type="button"
                            onClick={() => onPick(row.year)}
                            style={staggered(index)}
                            className={`${CARD} ${HOVER_CARD} ${styles.cardIn} flex flex-col items-start gap-1 p-4 text-left`}
                        >
                            <span className="text-2xl font-normal tabular-nums text-[#202124]">{row.year}</span>
                            <span className="text-sm text-[#5f6368]">
                                {row.questions} questions
                                {row.papers.length > 1 ? ` · ${row.papers.length} papers` : ''}
                            </span>
                        </button>
                    ))}
                </div>
            )}
        </section>
    );
}
