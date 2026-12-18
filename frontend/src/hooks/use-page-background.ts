import { useEffect } from 'react';

/** Colours the page behind the app while this screen is open, and puts the old colour back on leaving. */
export function usePageBackground(color: string) {
    useEffect(() => {
        const page = document.documentElement;
        const before = page.style.backgroundColor;
        page.style.backgroundColor = color;
        return () => {
            page.style.backgroundColor = before;
        };
    }, [color]);
}
