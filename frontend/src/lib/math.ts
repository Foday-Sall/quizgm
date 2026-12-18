/**
 * Question text is plain text. It is escaped before it is placed in the page,
 * and line breaks are kept. Powers written a^(b) become a real superscript. No LaTeX or maths engine is used.
 */
function escapeHtml(value: string): string {
    return value.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c] ?? c);
}

export function renderMathText(value: string | null | undefined): string {
    return escapeHtml(value ?? '')
        .replace(/\^\(((?:[^()]|\([^()]*\))*)\)/g, '<sup>$1</sup>')
        .replace(/\r?\n/g, '<br>');
}
