import { Atom, BookOpenText, Calculator, Dna, FlaskConical, Globe2, Landmark, Microscope, Sprout } from 'lucide-react';
import { EXAM_LABELS, type ExamSystem, PAPER_SUBJECTS, SUBJECTS } from '@/data/subjects';
import styles from './past-papers-section.module.css';

const PAPER_ICONS: Record<string, typeof Atom> = {
    english: BookOpenText,
    maths: Calculator,
    ses: Globe2,
    science: Microscope,
    agriculture: Sprout,
    physics: Atom,
    biology: Dna,
    chemistry: FlaskConical,
    geography: Globe2,
    'financial-accounting': Landmark,
    commerce: Calculator,
    government: Landmark,
    'literature-in-english': BookOpenText,
};

/** Past paper subjects for the student's exam (GABECE or WASSCE). */
export function PastPapersSection({ examSystem }: { examSystem: ExamSystem }) {
    const examLabel = EXAM_LABELS[examSystem];
    return (
        <div className="contents">
            <div id="past-papers" className={styles.quizPastPapers}>
                <div className={styles.sectionHeading}>
                    <div>
                        <div className={styles.sectionTitle}>Past Papers</div>
                        <p className={styles.sectionSubtitle}>{examLabel} practice for your exam path</p>
                    </div>
                    <span className={styles.examBadge}>{examLabel}</span>
                </div>
                <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-5 md:gap-4">
                    {PAPER_SUBJECTS[examSystem].map((subject) => {
                        const Icon = SUBJECTS.find((s) => s.slug === subject.slug)?.icon ?? PAPER_ICONS[subject.slug] ?? BookOpenText;
                        return (
                            <a
                                key={subject.slug}
                                href={`/learn/papers/${subject.slug}?exam=${examSystem}`}
                                className={styles.subjectCard}
                            >
                                <span className={styles.subjectIcon} aria-hidden="true">
                                    <Icon size={36} />
                                </span>
                                <span className={styles.yearPill}>{subject.range}</span>
                                <span className={styles.subjectName}>{subject.label}</span>
                                <span className={styles.subjectCaption}>{subject.caption}</span>
                                <span className={styles.subjectAction}>View papers</span>
                            </a>
                        );
                    })}
                </div>
            </div>
        </div>
    );
}
