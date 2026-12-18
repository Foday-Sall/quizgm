import styles from '../learn-page.module.css';
import { prefetchTab, type Tab, TABS } from './tabs';

export function BottomNav({ active, onSelect }: { active: Tab; onSelect: (tab: Tab) => void }) {
    return (
        <nav
            className={`${styles.bottomNav} fixed inset-x-0 bottom-0 z-[1000] border-t border-[#eee6df] bg-white/95 backdrop-blur-md md:inset-x-auto md:bottom-4 md:left-1/2 md:right-auto md:w-[min(600px,calc(100vw-32px))] md:-translate-x-1/2 md:rounded-t-2xl md:border-x md:border-[#eee6df] md:shadow-[0_8px_24px_rgba(50,35,25,0.08)]`}
        >
            <div
                className="flex items-center justify-around gap-1 px-2 py-2"
                style={{ paddingBottom: 'calc(8px + env(safe-area-inset-bottom))' }}
            >
                {TABS.map(({ id, label, src }) => (
                    <button
                        key={id}
                        type="button"
                        onClick={() => onSelect(id)}
                        onPointerEnter={() => prefetchTab(id)}
                        onFocus={() => prefetchTab(id)}
                        onTouchStart={() => prefetchTab(id)}
                        className={`${styles.navItem} ${active === id ? styles.active : ''}`}
                        aria-pressed={active === id}
                    >
                        <img
                            src={src}
                            alt=""
                            aria-hidden="true"
                            draggable={false}
                            className={`size-6 transition-all duration-200 ${active === id ? '' : 'opacity-50 grayscale'}`}
                        />
                        <span>{label}</span>
                    </button>
                ))}
            </div>
        </nav>
    );
}
