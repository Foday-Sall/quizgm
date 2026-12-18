export const PAGE = "min-h-screen bg-[#f8f9fb] font-['Google_Sans','Roboto',system-ui,sans-serif] text-[#202124]";
export const CARD = 'rounded-2xl border border-[#dadce0] bg-white shadow-[0_1px_2px_rgba(60,64,67,0.08)]';
export const HOVER_CARD = 'transition hover:shadow-[0_2px_8px_rgba(60,64,67,0.16)] active:scale-[0.99] disabled:opacity-60';
export const TEXT_BUTTON = 'text-sm font-medium text-[#1a73e8] hover:underline';
export const PRIMARY_BUTTON =
    'rounded-full bg-[#1a73e8] px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-[#1765cc]';
export const GHOST_BUTTON = 'rounded-full px-6 py-2.5 text-sm font-medium text-[#1a73e8] transition hover:bg-[#e8f0fe]';

export const staggered = (index: number) => ({ animationDelay: `${Math.min(index, 12) * 40}ms` });
