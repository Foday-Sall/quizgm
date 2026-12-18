export function GambiaBadge() {
    return (
        <div className="inline-flex items-center rounded-[28px] border border-[#e8e1da] bg-white px-4 py-2.5 shadow-[0_3px_10px_rgba(50,35,25,0.06)] md:px-5">
            <svg
                viewBox="0 0 48 32"
                role="img"
                aria-label="Gambia flag"
                className="mr-2.5 h-7 w-10 overflow-hidden rounded-[4px] border border-[#e8e1da] md:h-8 md:w-12"
            >
                <rect width="48" height="32" fill="#ce1126" />
                <rect y="11" width="48" height="10" fill="#ffffff" />
                <rect y="13" width="48" height="6" fill="#0c1c8c" />
                <rect y="21" width="48" height="11" fill="#3a7728" />
            </svg>
            <span className="text-xs font-extrabold uppercase tracking-[0.13em] text-[#24211f] md:text-sm">The Gambia</span>
        </div>
    );
}
