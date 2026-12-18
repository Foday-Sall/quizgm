import { PastPapersSection } from '@/components/learn/tabs/past-papers-section';
import { type LearnState } from '@/lib/progress';

/** Practice tab: past papers, with a search at the top. */
export function QuizTab({ state }: { state: LearnState }) {
    return (
        <div className="w-full min-w-0 max-w-full space-y-6 overflow-x-clip">
            <PastPapersSection examSystem={state.examSystem} />
        </div>
    );
}
