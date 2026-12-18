import { useEffect, useState } from 'react';
import { userMessage } from '@/lib/network';
import { fetchPapers, type PaperSummary } from '@/lib/papers';

type Loaded = { slug: string; papers: PaperSummary[] | null; error: string };

/** Results are tagged with their subject, so switching subjects never shows the previous subject's years. */
export function usePapers(slug: string) {
    const [loaded, setLoaded] = useState<Loaded | null>(null);
    const [attempt, setAttempt] = useState(0);

    useEffect(() => {
        let alive = true;
        fetchPapers(slug)
            .then((rows) => alive && setLoaded({ slug, papers: rows, error: '' }))
            .catch((e: unknown) => alive && setLoaded({ slug, papers: null, error: userMessage(e) }));
        return () => {
            alive = false;
        };
    }, [slug, attempt]);

    const current = loaded?.slug === slug ? loaded : null;
    const retry = () => {
        setLoaded(null);
        setAttempt((n) => n + 1);
    };

    return { papers: current?.papers ?? null, error: current?.error ?? '', retry };
}
