import { useMemo, useState } from 'react';
import { groupByYear, readRoundSize, type RoundSize, saveRoundSize } from '@/lib/papers';
import { LoadingGrid } from './loading-grid';
import { Notice } from './notice';
import { usePapers } from './use-papers';
import { YearList } from './year-list';
import { YearRounds } from './year-rounds';

/** Objective papers for one subject: pick a year, then a round. */
export function PaperList({ slug, onBack }: { slug: string; onBack: () => void }) {
    const { papers, error, retry } = usePapers(slug);
    const [year, setYear] = useState<number | null>(null);
    const [size, setSize] = useState<RoundSize>(readRoundSize);
    const years = useMemo(() => (papers ? groupByYear(papers) : []), [papers]);

    const changeSize = (next: RoundSize) => {
        setSize(next);
        saveRoundSize(next);
    };

    if (error) return <Notice text={error} onBack={onBack} onRetry={retry} />;
    if (!papers) return <LoadingGrid />;
    if (papers.length === 0) return <Notice text="No objective papers for this subject yet." onBack={onBack} />;

    const chosen = years.find((row) => row.year === year);
    if (chosen) return <YearRounds slug={slug} row={chosen} size={size} onSizeChange={changeSize} onBack={() => setYear(null)} />;
    return <YearList years={years} onPick={setYear} onBack={onBack} />;
}
