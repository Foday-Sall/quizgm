import { SUBJECTS } from '@/data/subjects';
import styles from './home-tab.module.css';

export const SUBJECTS_SECTION_ID = 'subjects-section';

export function SubjectGrid({ progress }: { progress: ReadonlyMap<string, number> }) {
    return (
        <div id={SUBJECTS_SECTION_ID}>
            <div className={styles.sectionTitle}>Subjects</div>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
                {SUBJECTS.map((subject) => {
                    const pct = progress.get(subject.slug) ?? 0;
                    return (
                        <a key={subject.slug} href={`/learn/${subject.slug}?from=home`} className="group block">
                            <div className="flex flex-col items-center gap-3 rounded-2xl border border-[#e8e1da] bg-white p-4 text-center shadow-[0_7px_18px_rgba(50,35,25,0.07)] transition-all group-hover:-translate-y-0.5 group-hover:shadow-[0_10px_24px_rgba(50,35,25,0.11)]">
                                <div
                                    className="flex h-[64px] w-[64px] items-center justify-center rounded-2xl border border-[#eee6df] bg-white shadow-[0_4px_10px_rgba(50,35,25,0.08)]"
                                    style={{ color: subject.text }}
                                >
                                    <subject.icon
                                        className="h-12 w-12 transition-transform duration-300 group-hover:-rotate-6"
                                        aria-hidden="true"
                                    />
                                </div>
                                <h3 className="text-sm font-extrabold uppercase tracking-wide text-[#24211f]">{subject.name}</h3>
                                <div className="h-2.5 w-full overflow-hidden rounded-full bg-[#f1e9e2]">
                                    <div className="h-full bg-[#00e0b0] transition-all duration-500" style={{ width: `${pct}%` }} />
                                </div>
                                <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#4a4a4a]">
                                    {pct > 0 ? `${pct}% complete` : 'Not started'}
                                </span>
                            </div>
                        </a>
                    );
                })}
            </div>
        </div>
    );
}
