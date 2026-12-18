import { LogoIcon } from '@/components/landing/logo-icon';

export function Footer() {
    return (
        <footer>
            <div className="container footer-container">
                <div className="footer-brand">
                    <a href="/" className="logo" aria-label="Quiz Gm Home">
                        <LogoIcon />
                        <span>quiz.gm</span>
                    </a>
                    <p className="footer-tagline">Improving GABECE Excellence.</p>
                </div>

                <nav className="footer-nav" aria-label="Footer Navigation">
                    <div className="footer-nav-group">
                        <h4>Platform</h4>
                        <a href="/about">About Us</a>
                        <a href="/privacy#privacy-policy">Privacy Policy</a>
                        <a href="/privacy#terms-of-service">Terms of Service</a>
                    </div>
                    <div className="footer-nav-group">
                        <h4>Contact</h4>
                        <a href="mailto:support@quiz.gm" className="footer-email-link">
                            support@quiz.gm
                        </a>
                        <a href="mailto:info@quiz.gm" className="footer-email-link">
                            info@quiz.gm
                        </a>
                    </div>
                </nav>

                <div className="footer-copyright">
                    <p>&copy; {new Date().getFullYear()} quiz.gm. All rights reserved.</p>
                </div>
            </div>
        </footer>
    );
}
