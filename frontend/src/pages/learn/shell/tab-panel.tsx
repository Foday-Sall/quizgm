import { type ReactNode, Suspense } from 'react';

/** Keeps an opened tab mounted, so switching back is instant and keeps scroll and form state. */
export function TabPanel({ hidden, children }: { hidden: boolean; children: ReactNode }) {
    return (
        <div hidden={hidden}>
            <Suspense fallback={<div className="min-h-[40vh]" aria-busy="true" />}>{children}</Suspense>
        </div>
    );
}
