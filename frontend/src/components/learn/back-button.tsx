import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';

export function BackButton({ href }: { href: string }) {
    return (
        <div className="mb-6">
            <Button
                onClick={() => location.assign(href)}
                variant="outline"
                size="lg"
                className="h-auto rounded-[8px] border-2 border-[#050505] bg-white px-5 py-2.5 text-sm font-extrabold uppercase tracking-wider text-[#050505] shadow-[4px_4px_0_#050505] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:shadow-[6px_6px_0_#050505] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_#050505]"
            >
                <ArrowLeft className="mr-1 size-4" />
                Back
            </Button>
        </div>
    );
}
