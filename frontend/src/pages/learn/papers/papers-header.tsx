import { ArrowLeft, ChevronDown } from 'lucide-react';
import { Link } from 'react-router';

export function PapersHeader({ exam, label, onPickSubject }: { exam: string; label: string; onPickSubject: () => void }) {
    return (
        <header className="sticky top-0 z-10 border-b border-[#dadce0] bg-white/95 backdrop-blur">
            <div className="mx-auto flex w-full max-w-[720px] items-center gap-3 px-4 py-3">
                <Link
                    to="/learn?tab=quiz"
                    aria-label="Back to Study"
                    className="grid size-10 shrink-0 place-items-center rounded-full text-[#5f6368] transition hover:bg-[#f1f3f4]"
                >
                    <ArrowLeft className="size-5" />
                </Link>
                <div className="min-w-0 flex-1">
                    <p className="text-xs font-medium uppercase tracking-wide text-[#5f6368]">{exam.toUpperCase()} past papers</p>
                    <h1 className="truncate text-xl font-normal text-[#202124]">{label}</h1>
                </div>
                <button
                    type="button"
                    onClick={onPickSubject}
                    className="inline-flex min-h-10 shrink-0 items-center gap-1 rounded-full px-3 text-sm font-medium text-[#1a73e8] transition hover:bg-[#e8f0fe]"
                >
                    Subject
                    <ChevronDown className="size-4" aria-hidden="true" />
                </button>
            </div>
        </header>
    );
}
