import { ChevronRight, Lock } from 'lucide-react';
import objectiveIcon from '@/assets/icons/papers/objective-icon.svg';
import theoryIcon from '@/assets/icons/papers/theory-icon.svg';
import { CARD, HOVER_CARD } from './styles';

export function PaperTypePicker({ onPickObjective }: { onPickObjective: () => void }) {
    return (
        <section className="grid gap-3">
            <p className="px-1 text-sm text-[#5f6368]">Choose a paper type</p>
            <button type="button" onClick={onPickObjective} className={`${CARD} ${HOVER_CARD} flex items-center gap-4 p-5 text-left`}>
                <img src={objectiveIcon} alt="" className="size-12 shrink-0" />
                <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium text-[#202124]">Objective</span>
                    <span className="block text-sm text-[#5f6368]">Multiple choice questions, by year</span>
                </span>
                <ChevronRight className="size-5 text-[#5f6368]" />
            </button>
            <div className={`${CARD} flex items-center gap-4 p-5 opacity-70`}>
                <img src={theoryIcon} alt="" className="size-12 shrink-0" />
                <span className="min-w-0 flex-1">
                    <span className="block text-base font-medium text-[#202124]">Theory</span>
                    <span className="block text-sm text-[#5f6368]">Coming soon</span>
                </span>
                <Lock className="size-5 text-[#9aa0a6]" />
            </div>
        </section>
    );
}
