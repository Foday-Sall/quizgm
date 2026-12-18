export interface Question {
    id: number;
    q: string;
    options: string[];
    /** null means the source paper does not supply a key; undefined means not yet checked. */
    answer?: number | null;
    explanation?: string;
    questionNumber?: string;
    promptText?: string;
    instructionText?: string;
    passageText?: string;
    gapNumber?: string;
    questionKind?: string;
    imageUrl?: string;
}
