import { useEffect } from 'react';

/** Sets the tab title and meta/OG description for the current page. */
export function usePageMeta(title: string, description: string) {
    useEffect(() => {
        document.title = title;
        const set = (selector: string, value: string) => document.querySelector(selector)?.setAttribute('content', value);
        set('meta[name="description"]', description);
        set('meta[property="og:title"]', title);
        set('meta[property="og:description"]', description);
    }, [title, description]);
}
