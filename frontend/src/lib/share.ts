export type ShareOutcome = 'shared' | 'copied' | 'dismissed';

/** Opens the share sheet, or copies the text and link when the browser has none. */
export async function shareLink(title: string, text: string, url: string): Promise<ShareOutcome> {
    try {
        if (navigator.share) {
            await navigator.share({ title, text, url });
            return 'shared';
        }
        await navigator.clipboard.writeText(`${text} ${url}`);
        return 'copied';
    } catch {
        return 'dismissed';
    }
}
