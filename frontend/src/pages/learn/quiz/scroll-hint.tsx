export function ScrollHint() {
    return (
        <div className="scroll-hint" role="status" aria-live="polite">
            <span>Scroll for more</span>
            <span className="scroll-hint-arrow" aria-hidden="true">
                ↓
            </span>
        </div>
    );
}
