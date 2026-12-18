import { useEffect, useRef } from 'react';

/** setTimeout that is cleared automatically when the component unmounts. */
export function useTimeouts() {
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);

    useEffect(() => {
        const pending = timers.current;
        return () => pending.forEach(clearTimeout);
    }, []);

    return (fn: () => void, ms: number) => {
        timers.current.push(setTimeout(fn, ms));
    };
}
