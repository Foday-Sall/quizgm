export const pctOf = (score: number, total: number) => (total > 0 ? Math.round((score / total) * 100) : 0);

export function relativeTime(iso: string): string {
    const mins = Math.floor((Date.now() - new Date(iso).getTime()) / 60000);
    if (mins < 1) return 'just now';
    if (mins < 60) return `${mins}m ago`;
    const h = Math.floor(mins / 60);
    if (h < 24) return `${h}h ago`;
    const d = Math.floor(h / 24);
    if (d === 1) return 'Yesterday';
    if (d < 7) return `${d}d ago`;
    return new Date(iso).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' });
}

export function greeting(): string {
    const hour = Number(
        new Intl.DateTimeFormat('en-GB', { hour: 'numeric', hourCycle: 'h23', timeZone: 'Africa/Banjul' }).format(new Date()),
    );
    return hour < 12 ? 'Good morning' : hour < 18 ? 'Good afternoon' : 'Good evening';
}

export function avatarColor(seed: string): string {
    const palette = ['#ff9600', '#1cb0f6', '#ce82ff', '#58cc02', '#ff4b4b', '#ffc800', '#ff6d43'];
    let hash = 0;
    for (let i = 0; i < seed.length; i++) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
    return palette[hash % palette.length];
}

export const optionLetter = (index: number) => String.fromCharCode(65 + index);

export const capitalize = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

export const initialOf = (name: string) => (name?.trim()?.[0] || '?').toUpperCase();
