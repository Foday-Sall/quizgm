import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router';
import { currentUser } from '@/lib/auth';

/** Sends signed-out visitors to /login, then back here after they sign in. */
export function RequireAuth({ children }: { children: ReactNode }) {
    const location = useLocation();
    if (!currentUser()) return <Navigate to={`/login?next=${encodeURIComponent(location.pathname + location.search)}`} replace />;
    return children;
}
