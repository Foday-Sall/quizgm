/**
 * Question display helpers ported from the original Quiz app (Quiz.svelte).
 * Cloze questions show only the sentence around their gap; the full passage opens in a reader.
 */
import { renderMathText } from '@/lib/math';

export interface DisplayQuestion {
    text: string;
    fullDirections?: string;
    passage?: string;
    gapNumber?: string;
}

/** The fields of a question that the display logic needs. Optional fields come from richer banks. */
export interface DisplayInput {
    q: string;
    promptText?: string;
    instructionText?: string;
    passageText?: string;
    gapNumber?: string;
    questionKind?: string;
}

/** Extracts the sentence that contains the gap marker (-77- or __77___) and blanks the gap. */
export function getGapSentence(passage: string, gapNumber?: string): string {
    if (!gapNumber) return '';
    const markerMatch = passage.match(new RegExp(`[-_]+\\s*${gapNumber}\\s*[-_]+`, 'i'));
    if (!markerMatch || markerMatch.index === undefined) return '';
    const marker = markerMatch[0];
    const markerIndex = markerMatch.index;
    const before = passage.slice(0, markerIndex);
    const start =
        Math.max(before.lastIndexOf('.'), before.lastIndexOf('!'), before.lastIndexOf('?'), before.lastIndexOf('\\n')) + 1;
    const after = passage.slice(markerIndex + marker.length);
    const ending = after.search(/[.!?](?:\s|$)/);
    const end = ending >= 0 ? markerIndex + marker.length + ending + 1 : passage.length;
    return passage.slice(start, end).trim().replace(marker, '__________');
}

export function getDisplayQuestion(question: DisplayInput | null): DisplayQuestion {
    if (!question) return { text: '' };
    const passage = question.passageText;
    const text =
        question.questionKind === 'cloze' && passage
            ? getGapSentence(passage, question.gapNumber) || question.promptText || question.q
            : question.promptText || question.q;
    return { text, fullDirections: question.instructionText, passage, gapNumber: question.gapNumber };
}

/** Renders question text as HTML with math, keeping dotted answer blanks attached to their sentence. */
export function renderQuestionText(value: string | null | undefined): string {
    const rendered = renderMathText(value);
    return rendered.replace(/([ \t]*)(\.{3,})/g, (_, whitespace: string, dots: string) => {
        const nonBreakingSpace = whitespace.replace(/[ \t]/g, String.fromCharCode(160));
        return `<span class="inline-dotted-blank">${nonBreakingSpace}${dots}</span>`;
    });
}

/** True when a question is long enough that the player should show the "Scroll for more" hint. */
export function hasLongQuestionContent(text: string, options: string[], hasImage: boolean): boolean {
    const optionsLength = options.reduce((total, option) => total + option.length, 0);
    return hasImage || text.length >= 180 || optionsLength >= 260 || options.some((option) => option.length >= 72);
}

/** Size tier for question text: longer questions get a smaller font so the card stays compact. */
export type TextSize = 'normal' | 'medium' | 'long' | 'xlong';

/** Plain-text length, ignoring HTML tags and extra whitespace. */
function plainLength(value: string): number {
    return value.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim().length;
}

export function questionTextSize(text: string): TextSize {
    const length = plainLength(text);
    if (length <= 90) return 'normal';
    if (length <= 170) return 'medium';
    if (length <= 260) return 'long';
    return 'xlong';
}

/** Size tier for an answer option (short answers stay at full size). */
export function answerTextSize(option: string): 'normal' | 'medium' | 'long' {
    const length = plainLength(option);
    if (length <= 28) return 'normal';
    if (length <= 56) return 'medium';
    return 'long';
}
