import { CARD, PRIMARY_BUTTON } from './styles';

export function ComingSoon({ title = 'Theory papers are coming soon', onBack }: { title?: string; onBack: () => void }) {
    return (
        <section className={`${CARD} p-8 text-center`}>
            <p className="text-base font-medium text-[#202124]">{title}</p>
            <p className="mt-1 text-sm text-[#5f6368]">Practise the WASSCE objective papers for now.</p>
            <button type="button" onClick={onBack} className={`mt-5 ${PRIMARY_BUTTON}`}>
                Back
            </button>
        </section>
    );
}
