import { useState } from 'react';
import { useNavigate, useParams, useSearchParams } from 'react-router';
import { PickerSheet } from '@/components/picker-sheet';
import { type ExamSystem, PAPER_SUBJECTS } from '@/data/subjects';
import { usePageMeta } from '@/hooks/use-page-meta';
import '@/styles/app.css';
import { ComingSoon } from './coming-soon';
import { PaperList } from './paper-list';
import { PaperTypePicker } from './paper-type-picker';
import { PapersHeader } from './papers-header';
import { PAGE } from './styles';

const subjectLabel = (exam: ExamSystem, slug: string) => PAPER_SUBJECTS[exam].find((s) => s.slug === slug)?.label ?? slug;

export default function PapersPage() {
    const params = useParams();
    const [search] = useSearchParams();
    const navigate = useNavigate();
    const exam: ExamSystem = search.get('exam') === 'gabece' ? 'gabece' : 'wassce';
    const slug = params.subject ?? '';
    const label = subjectLabel(exam, slug);
    usePageMeta(`${label} past papers - Quiz GM`, `${exam.toUpperCase()} ${label} past papers.`);

    const [mode, setMode] = useState<'objective' | 'theory' | null>(null);
    const [subjectOpen, setSubjectOpen] = useState(false);

    const content = () => {
        if (exam === 'gabece') return <ComingSoon title="GABECE papers are coming soon" onBack={() => history.back()} />;
        if (mode === 'objective') return <PaperList slug={slug} onBack={() => setMode(null)} />;
        if (mode === 'theory') return <ComingSoon onBack={() => setMode(null)} />;
        return <PaperTypePicker onPickObjective={() => setMode('objective')} />;
    };

    return (
        <div className={PAGE}>
            <PapersHeader exam={exam} label={label} onPickSubject={() => setSubjectOpen(true)} />
            <main className="mx-auto w-full max-w-[720px] px-4 pb-28 pt-5">{content()}</main>
            {subjectOpen && (
                <PickerSheet
                    title="Choose a subject"
                    searchable
                    selected={slug}
                    options={PAPER_SUBJECTS[exam].map((item) => ({ value: item.slug, label: item.label, detail: item.caption }))}
                    onSelect={(value) => navigate(`/learn/papers/${value}?exam=${exam}`)}
                    onClose={() => setSubjectOpen(false)}
                />
            )}
        </div>
    );
}
