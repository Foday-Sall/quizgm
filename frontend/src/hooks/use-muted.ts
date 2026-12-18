import { useState } from 'react';
import { isMuted, setMuted } from '@/lib/sounds';

export function useMuted() {
    const [muted, setMutedState] = useState(isMuted);
    const toggle = () => {
        setMuted(!muted);
        setMutedState(!muted);
    };
    return [muted, toggle] as const;
}
