export function LogoIcon() {
    return (
        <div className="logo-icon">
            <svg viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <rect x="3" y="3" width="18" height="18" rx="4" fill="var(--secondary)" stroke="var(--text)" strokeWidth="2" />
                <circle cx="12" cy="12" r="5" fill="var(--bg)" stroke="var(--text)" strokeWidth="2" />
                <circle cx="12" cy="12" r="2" fill="var(--primary)" />
            </svg>
        </div>
    );
}
