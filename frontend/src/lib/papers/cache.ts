import { readJson, readStored, removeStored, writeStored } from '@/lib/storage';
import type { CachedPaper } from './types';

/**
 * Opened papers are kept on the device so a round can start offline. Storage is small
 * (about 5 MB), so only the most recently used papers are kept: least recently used goes first.
 */
const PREFIX = 'qx-paper-v2:';
const RECENT_KEY = 'qx-paper-v2-recent';
const MAX_PAPERS = 6;

const paperKey = (paperId: string) => PREFIX + paperId;
const readRecent = () => readJson<string[]>(RECENT_KEY) ?? [];

function markRecent(paperId: string): string[] {
    const recent = [paperId, ...readRecent().filter((id) => id !== paperId)];
    writeStored(RECENT_KEY, JSON.stringify(recent));
    return recent;
}

/** Cheap existence check: no JSON parsing. */
export const hasPaperCache = (paperId: string) => readStored(paperKey(paperId)) !== null;

export function readPaperCache(paperId: string): CachedPaper | null {
    const paper = readJson<CachedPaper>(paperKey(paperId));
    if (paper) markRecent(paperId);
    return paper;
}

export function writePaperCache(paperId: string, paper: CachedPaper): void {
    const recent = markRecent(paperId);
    while (recent.length > MAX_PAPERS) removeStored(paperKey(recent.pop()!));

    const json = JSON.stringify(paper);
    for (;;) {
        try {
            localStorage.setItem(paperKey(paperId), json);
            break;
        } catch {
            const oldest = recent.length > 1 ? recent.pop()! : null;
            if (!oldest) throw new Error('Not enough space on this device to open this paper.');
            removeStored(paperKey(oldest));
        }
    }
    writeStored(RECENT_KEY, JSON.stringify(recent));
}
