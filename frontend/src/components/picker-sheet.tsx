import { Check } from 'lucide-react';
import { useEffect, useState } from 'react';
import styles from './picker-sheet.module.css';

export type PickerOption = { value: string; label: string; detail?: string };

type Props = {
    title: string;
    options: PickerOption[];
    selected?: string;
    /** Show a search box above the list. Use when there are many options. */
    searchable?: boolean;
    onSelect: (value: string) => void;
    onClose: () => void;
};

const CLOSE_MS = 180;

/** A bottom sheet for choosing one option. Closes on Escape, on the scrim, or after a choice. */
export function PickerSheet({ title, options, selected, searchable = false, onSelect, onClose }: Props) {
    const [closing, setClosing] = useState<'pick' | 'dismiss' | null>(null);
    const [query, setQuery] = useState('');

    const finish = (kind: 'pick' | 'dismiss', value?: string) => {
        if (closing) return;
        setClosing(kind);
        window.setTimeout(() => {
            if (kind === 'pick' && value !== undefined) onSelect(value);
            onClose();
        }, CLOSE_MS);
    };

    useEffect(() => {
        const onKey = (event: KeyboardEvent) => event.key === 'Escape' && finish('dismiss');
        window.addEventListener('keydown', onKey);
        return () => window.removeEventListener('keydown', onKey);
        // finish is recreated each render but only reads `closing`; re-subscribing is harmless.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [closing]);

    const needle = query.trim().toLowerCase();
    const shown = needle
        ? options.filter((option) => `${option.label} ${option.detail ?? ''}`.toLowerCase().includes(needle))
        : options;
    const isClosing = closing !== null;

    return (
        <>
            <div className={`${styles.scrim} ${isClosing ? styles.scrimClosing : ''}`} onClick={() => finish('dismiss')} aria-hidden="true" />
            <div
                className={`${styles.sheet} ${isClosing ? styles.sheetClosing : ''}`}
                role="dialog"
                aria-modal="true"
                aria-label={title}
            >
                <div className={styles.handle} aria-hidden="true" />
                <h2 className={styles.title}>{title}</h2>
                {searchable && (
                    <input
                        type="search"
                        className={styles.search}
                        placeholder="Search"
                        aria-label={`Search ${title.toLowerCase()}`}
                        value={query}
                        onChange={(event) => setQuery(event.target.value)}
                        autoFocus
                    />
                )}
                <ul className={styles.list}>
                    {shown.map((option) => {
                        const isSelected = option.value === selected;
                        return (
                            <li key={option.value}>
                                <button
                                    type="button"
                                    className={`${styles.option} ${isSelected ? styles.selected : ''}`}
                                    aria-pressed={isSelected}
                                    onClick={() => finish('pick', option.value)}
                                >
                                    <span className={styles.text}>
                                        <span className={styles.label}>{option.label}</span>
                                        {option.detail && <span className={styles.detail}>{option.detail}</span>}
                                    </span>
                                    {isSelected && <Check className={`size-5 ${styles.tick}`} aria-hidden="true" />}
                                </button>
                            </li>
                        );
                    })}
                </ul>
                {shown.length === 0 && <p className={styles.empty}>No matches for “{query}”.</p>}
            </div>
        </>
    );
}
