import { useEffect } from 'react';
import { Link, isRouteErrorResponse, useRouteError } from 'react-router';

const RETRY_KEY = 'qx-chunk-retry';

/** Errors from a page file that failed to download (usually a new build went out while the tab was open). */
function isChunkError(error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    return /preload CSS|dynamically imported module|Loading chunk|Failed to fetch|Importing a module script failed/i.test(message);
}

/** Friendly page shown instead of React Router's developer error screen. */
export function RouteError() {
    const error = useRouteError();
    const chunk = !isRouteErrorResponse(error) && isChunkError(error);

    useEffect(() => {
        // Reload once so the browser picks up the newest files. A second failure shows the message instead of looping.
        if (chunk && !sessionStorage.getItem(RETRY_KEY)) {
            sessionStorage.setItem(RETRY_KEY, '1');
            window.location.reload();
        }
    }, [chunk]);

    return (
        <main className="grid min-h-dvh place-items-center bg-[#fff8f3] p-6 text-center text-[#050505]">
            <div className="max-w-sm">
                <h1 className="text-xl font-extrabold">Something did not load</h1>
                <p className="mt-2 text-sm font-semibold text-[#4a4a4a]">
                    Refresh the page to get the latest version. Your progress is saved.
                </p>
                <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                    <button
                        type="button"
                        onClick={() => window.location.reload()}
                        className="rounded-xl bg-[#ff3e00] px-5 py-2.5 text-sm font-extrabold text-white shadow-[0_4px_0_#b82c00] active:translate-y-1 active:shadow-none"
                    >
                        Refresh
                    </button>
                    <Link to="/learn" className="text-sm font-extrabold text-[#4d61ff] underline underline-offset-4">
                        Back to Learn
                    </Link>
                </div>
            </div>
        </main>
    );
}
