/**
 * Card with a liquid folder tab. Each tab has its own icon, rows and empty message.
 *
 * Layers, back to front:
 *  1. The grey tab strip background (not filtered, so the other tabs stay flat).
 *  2. The card body and the active tab, drawn as two shapes under one goo filter, so the tab
 *     reads as part of the card. The tab moves on two springs (left and right edge at different
 *     speeds), so it stretches on the way to the next tab.
 *  3. Tab labels, header and rows.
 * Rows leave toward the tab you came from and arrive from the one you went to.
 */
import { ChevronDown } from 'lucide-react';
import type { IconComponent } from '@/components/icons/types';
import { type CSSProperties, type KeyboardEvent, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from 'react';
import styles from './liquid-tabs-card.module.css';

export type LiquidTabsTheme = 'light' | 'dark' | 'auto';

export interface CardRow {
    id: string;
    icon: IconComponent;
    iconStyle?: CSSProperties;
    title: string;
    body: string;
    /** Shown on the right, e.g. a time or a score. */
    trailing?: ReactNode;
    unread?: boolean;
}

export interface CardTab {
    id: string;
    label: string;
    icon: IconComponent;
    rows: CardRow[];
    /** Shown when the tab has no rows. */
    empty?: string;
}

interface LiquidTabsCardProps {
    title: string;
    subtitle?: string;
    tabs: CardTab[];
    /** Tabs shown in the strip. Others go in the overflow menu. */
    visibleCount?: number;
    theme?: LiquidTabsTheme;
    className?: string;
}

type Edges = { left: number; right: number };

/** Two springs share one tab: the left and right edges move at different speeds, so it stretches. */
function useTabSprings(target: Edges | null): Edges | null {
    const [edges, setEdges] = useState<Edges | null>(null);
    const state = useRef({ left: 0, right: 0, vl: 0, vr: 0, ready: false });
    const targetRef = useRef(target);
    useEffect(() => {
        targetRef.current = target;
    }, [target]);
    const frame = useRef(0);

    useEffect(() => {
        const reduce = typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const step = () => {
            frame.current = 0;
            const t = targetRef.current;
            if (!t) return;
            const s = state.current;
            if (!s.ready || reduce) {
                s.left = t.left;
                s.right = t.right;
                s.vl = 0;
                s.vr = 0;
                s.ready = true;
            } else {
                // Leading edge is quicker; trailing edge lags, which is what makes the tab stretch.
                s.vl = (s.vl + (t.left - s.left) * 0.2) * 0.7;
                s.left += s.vl;
                s.vr = (s.vr + (t.right - s.right) * 0.12) * 0.74;
                s.right += s.vr;
            }
            setEdges({ left: s.left, right: s.right });
            const settled = Math.abs(t.left - s.left) + Math.abs(t.right - s.right) + Math.abs(s.vl) + Math.abs(s.vr) < 0.05;
            if (!settled) frame.current = requestAnimationFrame(step);
        };
        if (!frame.current) frame.current = requestAnimationFrame(step);
        return () => {
            cancelAnimationFrame(frame.current);
            frame.current = 0;
        };
    }, [target?.left, target?.right]);

    return edges;
}

export function LiquidTabsCard({ title, subtitle, tabs, visibleCount = 3, theme = 'auto', className }: LiquidTabsCardProps) {
    const initialVisible = tabs.slice(0, visibleCount).map((t) => t.id);
    const [visible, setVisible] = useState<string[]>(initialVisible);
    const [active, setActive] = useState<string>(tabs[0]?.id ?? '');
    const [shown, setShown] = useState<string>(tabs[0]?.id ?? '');
    const [phase, setPhase] = useState<'idle' | 'out' | 'in'>('idle');
    const [dir, setDir] = useState<1 | -1>(1);
    const [menuOpen, setMenuOpen] = useState(false);
    const [rolling, setRolling] = useState<string | null>(null);
    const [rollCount, setRollCount] = useState(0);
    const [selectedKey, setSelectedKey] = useState<string | null>(null);
    const [selectCount, setSelectCount] = useState(0);
    const [hover, setHover] = useState<{ top: number; height: number } | null>(null);

    const tabRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const rowRefs = useRef<Record<string, HTMLButtonElement | null>>({});
    const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
    const menuRef = useRef<HTMLDivElement>(null);

    const tabById = (id: string) => tabs.find((t) => t.id === id);

    // Measure the active tab against the strip so the liquid shape can follow it.
    const [target, setTarget] = useState<Edges | null>(null);
    useLayoutEffect(() => {
        const measure = () => {
            const el = tabRefs.current[active];
            if (el) setTarget({ left: el.offsetLeft, right: el.offsetLeft + el.offsetWidth });
        };
        measure();
        window.addEventListener('resize', measure);
        return () => window.removeEventListener('resize', measure);
    }, [active, visible]);
    const edges = useTabSprings(target);

    useEffect(() => () => timers.current.forEach(clearTimeout), []);

    useEffect(() => {
        if (!menuOpen) return;
        const onDown = (e: MouseEvent) => {
            if (!menuRef.current?.contains(e.target as Node)) setMenuOpen(false);
        };
        document.addEventListener('mousedown', onDown);
        return () => document.removeEventListener('mousedown', onDown);
    }, [menuOpen]);

    const later = (fn: () => void, ms: number) => {
        timers.current.push(setTimeout(fn, ms));
    };

    const switchTo = (id: string, strip: string[] = visible) => {
        if (id === active) return;
        const from = strip.indexOf(active);
        const to = strip.indexOf(id);
        setDir(to >= from ? 1 : -1);
        setActive(id);
        timers.current.forEach(clearTimeout);
        timers.current = [];
        setPhase('out');
        // Old rows leave toward the tab you came from; the new tab's rows arrive from the one you went to.
        later(() => {
            setShown(id);
            setPhase('in');
            setHover(null);
        }, 170);
        later(() => setPhase('idle'), 640);
    };

    const onTabKey = (e: KeyboardEvent<HTMLDivElement>) => {
        const i = visible.indexOf(active);
        let next = -1;
        if (e.key === 'ArrowRight') next = (i + 1) % visible.length;
        if (e.key === 'ArrowLeft') next = (i - 1 + visible.length) % visible.length;
        if (e.key === 'Home') next = 0;
        if (e.key === 'End') next = visible.length - 1;
        if (next < 0) return;
        e.preventDefault();
        const id = visible[next];
        switchTo(id);
        tabRefs.current[id]?.focus();
    };

    // An overflow pick replaces the last visible tab; its label rolls over as the tab slides to it.
    const pickOverflow = (id: string) => {
        const nextVisible = [...visible.slice(0, -1), id];
        setVisible(nextVisible);
        setMenuOpen(false);
        setRolling(id);
        setRollCount((c) => c + 1);
        switchTo(id, nextVisible);
    };

    const current = tabById(shown);
    const rows = current?.rows ?? [];
    const overflow = tabs.filter((t) => !visible.includes(t.id));

    const onRowEnter = (id: string) => {
        const row = rowRefs.current[id];
        if (row) setHover({ top: row.offsetTop, height: row.offsetHeight });
    };

    return (
        <section className={`${styles.card} ${className ?? ''}`} data-theme={theme} aria-label={title}>
            <svg width="0" height="0" className={styles.gooDefs} aria-hidden="true" focusable="false">
                <defs>
                    <filter id="liquid-tab-goo" x="-20%" y="-40%" width="140%" height="180%" colorInterpolationFilters="sRGB">
                        <feGaussianBlur in="SourceGraphic" stdDeviation="6" result="blur" />
                        <feColorMatrix in="blur" mode="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 22 -9" result="goo" />
                        <feComposite in="SourceGraphic" in2="goo" operator="atop" />
                    </filter>
                </defs>
            </svg>

            {/* Layer 1: grey strip, outside the filter. */}
            <div className={styles.strip} role="tablist" aria-label={`${title} sections`} onKeyDown={onTabKey}>
                {visible.map((id) => {
                    const tab = tabById(id);
                    if (!tab) return null;
                    const isActive = id === active;
                    const Icon = tab.icon;
                    return (
                        <button
                            key={id}
                            ref={(el) => {
                                tabRefs.current[id] = el;
                            }}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            tabIndex={isActive ? 0 : -1}
                            className={`${styles.tab} ${isActive ? styles.tabActive : ''}`}
                            onClick={() => switchTo(id)}
                        >
                            <Icon size={15} strokeWidth={2.4} aria-hidden="true" className={styles.tabIcon} />
                            <span key={rolling === id ? `roll-${rollCount}` : id} className={`${styles.tabLabel} ${rolling === id ? styles.roll : ''}`}>
                                {tab.label}
                            </span>
                        </button>
                    );
                })}
                {overflow.length > 0 && (
                    <div className={styles.overflow} ref={menuRef}>
                        <button
                            type="button"
                            className={styles.chevron}
                            aria-label="More sections"
                            aria-haspopup="menu"
                            aria-expanded={menuOpen}
                            onClick={() => setMenuOpen((o) => !o)}
                        >
                            <ChevronDown size={16} aria-hidden="true" />
                        </button>
                        {menuOpen && (
                            <div className={styles.menu} role="menu">
                                {overflow.map((tab) => (
                                    <button key={tab.id} type="button" role="menuitem" className={styles.menuItem} onClick={() => pickOverflow(tab.id)}>
                                        {tab.label}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
            </div>

            {/* Layer 2: card body and active tab under the goo filter. */}
            <div className={styles.surface} aria-hidden="true">
                <div className={styles.body} />
                {edges && <div className={styles.liquidTab} style={{ left: edges.left, width: Math.max(0, edges.right - edges.left) }} />}
            </div>

            {/* Layer 3: content above the surface. */}
            <div className={styles.content}>
                <header className={styles.header}>
                    <h2 className={styles.title}>{title}</h2>
                    {subtitle && <p className={styles.subtitle}>{subtitle}</p>}
                </header>

                <div className={styles.listWrap} onMouseLeave={() => setHover(null)}>
                    {hover && rows.length > 0 && (
                        <div className={styles.hover} style={{ transform: `translateY(${hover.top}px)`, height: hover.height }} />
                    )}
                    <div
                        key={shown}
                        className={`${styles.rows} ${phase === 'out' ? styles.rowsOut : ''}`}
                        style={{ ['--dir' as string]: dir }}
                        role="tabpanel"
                    >
                        {rows.length === 0 && <p className={styles.empty}>{current?.empty ?? 'Nothing here yet.'}</p>}
                        {rows.map((row, i) => {
                            const Icon = row.icon;
                            const key = `${shown}:${row.id}`;
                            const isSelected = selectedKey === key;
                            return (
                                <button
                                    key={row.id}
                                    ref={(el) => {
                                        rowRefs.current[row.id] = el;
                                    }}
                                    type="button"
                                    className={`${styles.row} ${phase === 'in' ? styles.rowIn : ''}`}
                                    style={{ ['--i' as string]: i }}
                                    onMouseEnter={() => onRowEnter(row.id)}
                                    onFocus={() => onRowEnter(row.id)}
                                    onClick={() => {
                                        setSelectedKey(key);
                                        setSelectCount((c) => c + 1);
                                    }}
                                >
                                    <span
                                        key={isSelected ? `sel-${selectCount}` : 'idle'}
                                        className={`${styles.avatar} ${isSelected ? styles.avatarSelected : ''}`}
                                        style={!isSelected && row.iconStyle ? row.iconStyle : undefined}
                                    >
                                        <Icon size={18} aria-hidden="true" />
                                    </span>
                                    <span className={styles.copy}>
                                        <span className={styles.rowTitle}>
                                            {row.title}
                                            {row.unread && <span className={styles.unread} aria-label="Unread" />}
                                        </span>
                                        <span className={styles.rowBody}>{row.body}</span>
                                    </span>
                                    {row.trailing !== undefined && <span className={styles.trailing}>{row.trailing}</span>}
                                </button>
                            );
                        })}
                    </div>
                </div>
            </div>
        </section>
    );
}
