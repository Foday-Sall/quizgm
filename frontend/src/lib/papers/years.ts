import type { PaperSummary, YearRow } from './types';

/** Papers grouped by year, newest first, in one pass with a hash map: O(n) plus sorting the years. */
export function groupByYear(papers: PaperSummary[]): YearRow[] {
    const byYear = new Map<number, YearRow>();
    for (const paper of papers) {
        const row = byYear.get(paper.year) ?? { year: paper.year, questions: 0, papers: [] };
        row.questions += paper.questions;
        row.papers.push(paper);
        byYear.set(paper.year, row);
    }
    return [...byYear.values()].sort((a, b) => b.year - a.year);
}

export function filterYears(rows: YearRow[], query: string): YearRow[] {
    const needle = query.trim().toLowerCase();
    if (!needle) return rows;
    return rows.filter(
        (row) => String(row.year).includes(needle) || row.papers.some((paper) => paper.title?.toLowerCase().includes(needle)),
    );
}

export function paperLabel(paper: PaperSummary, index: number): string {
    return paper.title ? paper.title.replace(/^WASSCE\s+\d{4}\s+/i, '') : `Paper ${index + 1}`;
}
