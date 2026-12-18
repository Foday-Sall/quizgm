import { useEffect, useState } from 'react';
import { loadState, nextHeartInSeconds } from '@/lib/progress';

/** Seconds until the next heart refills, ticking each second while `active`. */
export function useHeartCountdown(active: boolean): number {
    const [seconds, setSeconds] = useState(() => nextHeartInSeconds(loadState()));

    useEffect(() => {
        if (!active) return;
        const tick = () => setSeconds(nextHeartInSeconds(loadState()));
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [active]);

    return seconds;
}
