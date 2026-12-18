import { useEffect, useRef, useState } from 'react';
import { LogoIcon } from '@/components/landing/logo-icon';
import { currentUser } from '@/lib/auth';

export function Navbar() {
    const user = currentUser();
    const [menuOpen, setMenuOpen] = useState(false);
    const [dropdownOpen, setDropdownOpen] = useState(false);
    const userMenuRef = useRef<HTMLDivElement>(null);

    const userName = user?.name || user?.email || 'User';
    const userInitial = userName.charAt(0).toUpperCase();

    useEffect(() => {
        const onClick = (e: MouseEvent) => {
            if (!userMenuRef.current?.contains(e.target as Node)) setDropdownOpen(false);
        };
        const onKey = (e: KeyboardEvent) => {
            if (e.key === 'Escape') {
                setDropdownOpen(false);
                setMenuOpen(false);
            }
        };
        document.addEventListener('click', onClick);
        document.addEventListener('keydown', onKey);
        return () => {
            document.removeEventListener('click', onClick);
            document.removeEventListener('keydown', onKey);
        };
    }, []);

    return (
        <header className={`navbar animated-fade-in${menuOpen ? ' mobile-menu-open' : ''}`}>
            <div className="container nav-container">
                <a href="/" className="logo" aria-label="Quiz Gm Home">
                    <LogoIcon />
                    <span>quiz.gm</span>
                </a>

                <button
                    type="button"
                    className="nav-toggle"
                    aria-label="Toggle navigation menu"
                    aria-controls="site-navigation"
                    aria-expanded={menuOpen}
                    onClick={() => setMenuOpen((o) => !o)}
                >
                    <span></span>
                    <span></span>
                    <span></span>
                </button>

                <div className="nav-menu-panel" id="site-navigation">
                    <nav className="nav-links" aria-label="Main Navigation">
                        <a href="/about" className="nav-link-mobile">
                            About Us
                        </a>
                        <a href="mailto:support@quiz.gm" className="nav-link-mobile">
                            Contact
                        </a>
                        <a href="/privacy" className="nav-link-mobile">
                            Terms &amp; Privacy
                        </a>
                    </nav>

                    <div className="nav-actions">
                        {user ? (
                            <>
                                <a href="/learn" className="btn-dashboard">
                                    Dashboard
                                </a>
                                <div className="user-menu" ref={userMenuRef}>
                                    <button
                                        className="user-avatar"
                                        aria-label="User menu"
                                        aria-expanded={dropdownOpen}
                                        onClick={(e) => {
                                            e.stopPropagation();
                                            setDropdownOpen((o) => !o);
                                        }}
                                    >
                                        <span>{userInitial}</span>
                                    </button>
                                    <div className={`user-dropdown${dropdownOpen ? ' open' : ''}`} role="menu">
                                        <div className="user-info">
                                            <span className="user-name">{userName}</span>
                                            <span className="user-email">{user.email}</span>
                                        </div>
                                        <a href="/learn" className="dropdown-item" role="menuitem">
                                            Dashboard
                                        </a>
                                        <hr className="dropdown-divider" />
                                        <a href="/logout" className="dropdown-item dropdown-signout" role="menuitem">
                                            Sign Out
                                        </a>
                                    </div>
                                </div>
                            </>
                        ) : (
                            <>
                                <a href="/login" className="btn-login">
                                    Log In
                                </a>
                                <a href="/signup" className="btn-primary-sm">
                                    Get Started
                                </a>
                            </>
                        )}
                    </div>
                </div>
            </div>
        </header>
    );
}
