import { useCallback, useState } from 'react';

const SCROLL_DISMISS_PX = 18;

/** Hides the "Scroll for more" hint once the player has scrolled on the current question. */
export function useScrollHint(index: number) {
    const [element, setElement] = useState<HTMLDivElement | null>(null);
    const [dismissedFor, setDismissedFor] = useState<number | null>(null);
    const ref = useCallback((node: HTMLDivElement | null) => setElement(node), []);
    const onScroll = () => {
        if (dismissedFor !== index && (element?.scrollTop ?? 0) > SCROLL_DISMISS_PX) setDismissedFor(index);
    };
    return [ref, onScroll, dismissedFor === index] as const;
}
