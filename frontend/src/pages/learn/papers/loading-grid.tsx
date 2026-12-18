export function LoadingGrid() {
    return (
        <div className="grid grid-cols-2 gap-3" aria-busy="true">
            {[0, 1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-2xl bg-[#e8eaed]" />
            ))}
        </div>
    );
}
