import { useEffect, useState } from 'react';
import { Spinner } from '@/components/ui/spinner';
import { completeGoogleSignIn } from '@/lib/auth';

/** Adopt the WordPress session cookie set by the server-side Google OAuth callback. */
export default function GoogleCallbackPage() {
    const [error, setError] = useState('');
    const result = new URLSearchParams(window.location.search);
    const status = result.get('status');
    const statusError = status !== 'success' ? (result.get('google') === 'not-configured' ? 'Google sign-in is not configured yet.' : 'Google sign-in could not be completed.') : '';

    useEffect(() => {
        if (status !== 'success') {
            window.setTimeout(() => window.location.replace('/login?error=google'), 1800);
            return;
        }
        completeGoogleSignIn().then((err) => {
            if (err) {
                setError(err);
                window.setTimeout(() => window.location.replace('/login?error=google'), 1500);
                return;
            }
            window.location.replace('/learn');
        });
    }, [status]);

    return (
        <div className="flex min-h-[60vh] flex-col items-center justify-center gap-3 p-6 text-center">
            <Spinner />
            <p className="text-sm text-gray-600">{error || statusError || 'Signing you in with Google...'}</p>
        </div>
    );
}
