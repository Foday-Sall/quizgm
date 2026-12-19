import { StrictMode } from 'react';
import { createRoot } from 'react-dom/client';
import { RouterProvider } from 'react-router';
import { router } from '@/router';
import { NetworkBanner } from '@/components/network-banner';
import { ToastProvider } from '@/components/toast';
import { Analytics } from '@vercel/analytics/react';
import { loadBootstrap } from '@/lib/bootstrap';

void loadBootstrap().then(() =>
    createRoot(document.getElementById('root')!).render(
    <StrictMode>
        <ToastProvider>
            <NetworkBanner />
            <RouterProvider router={router} />
            <Analytics />
        </ToastProvider>
    </StrictMode>,
    ),
);
