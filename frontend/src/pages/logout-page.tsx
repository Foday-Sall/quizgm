import { useEffect } from 'react';
import { signOut } from '@/lib/auth';
import { flushSync } from '@/lib/progress';

export default function LogoutPage() {
    useEffect(() => {
        // Save any change still waiting to sync (like a new exam path) before the session ends.
        const timeout = new Promise((resolve) => setTimeout(resolve, 3000));
        void Promise.race([flushSync(), timeout]).finally(async () => {
            await signOut();
            window.location.replace('/');
        });
    }, []);
    return null;
}
