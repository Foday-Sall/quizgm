import { ArrowRight } from 'lucide-react';
import { FurMascot } from '@/components/learn/mascots/fur-mascot';
import { Button } from '@/components/ui/button';

const START_BUTTON =
    'bg-[#ff3e00] hover:bg-[#ff5a1f] text-white border-0 rounded-xl px-5 py-2.5 h-auto text-sm font-extrabold uppercase tracking-wider shadow-[0_4px_0_#b82c00] hover:shadow-[0_3px_0_#b82c00] hover:translate-y-px active:translate-y-1 active:shadow-none transition-[transform,box-shadow] duration-150';

export function WelcomeCard({ firstName, onStart }: { firstName: string; onStart: () => void }) {
    return (
        <div className="flex flex-col gap-3 rounded-2xl border border-[#e8e1da] bg-white p-4 shadow-[0_10px_28px_rgba(50,35,25,0.08)] md:flex-row md:items-center md:gap-4 md:p-5">
            <div className="shrink-0">
                <FurMascot
                    color="#ff3e00"
                    shape="heart"
                    fluff={1}
                    density={1.4}
                    mess={0.3}
                    seed={7}
                    className="h-20 w-20 md:h-24 md:w-24"
                />
            </div>
            <div className="min-w-0 flex-1">
                <span className="mb-1 inline-block rounded-full bg-[#e7f7ef] px-3 py-1 text-xs font-extrabold uppercase tracking-wider text-[#28765b]">
                    Welcome
                </span>
                <h2 className="text-[18px] font-extrabold leading-tight text-[#24211f] md:text-[22px]">Ready to learn, {firstName}!</h2>
            </div>
            <div className="w-full shrink-0 md:w-auto">
                <Button onClick={onStart} className={`${START_BUTTON} w-full md:w-auto`}>
                    Start Quiz <ArrowRight className="ml-1 size-4" />
                </Button>
            </div>
        </div>
    );
}
