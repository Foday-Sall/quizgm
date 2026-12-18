import { type ReactNode, useEffect } from 'react';
import { Footer } from '@/components/landing/footer';
import { Navbar } from '@/components/landing/navbar';
import '@/styles/landing/index.css';

/** Marks <html> as a landing page while mounted, so the landing's html/body rules
 *  (white background, smooth scroll, no sideways scroll) don't leak into the dashboard. */
function useLandingRoot() {
    useEffect(() => {
        const html = document.documentElement;
        html.classList.add('qz-landing-root');
        return () => html.classList.remove('qz-landing-root');
    }, []);
}

export function LandingLayout({ children }: { children: ReactNode }) {
    useLandingRoot();
    return (
        <div className="qz-landing">
            <div className="page-background">
                <div className="grid-overlay"></div>
                <div className="bold-geometric-accent shape-top-right"></div>
                <div className="bold-geometric-accent shape-bottom-left"></div>
            </div>
            <Navbar />
            <main>{children}</main>
            <Footer />
        </div>
    );
}
