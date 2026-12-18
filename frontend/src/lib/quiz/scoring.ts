import type { Question } from '@/data/questions';
import type { Answers, Mistake } from './types';

export function countCorrect(questions: Question[], answers: Answers): number {
    let correct = 0;
    for (let i = 0; i < questions.length; i++) if (questions[i].answer != null && answers[i] === questions[i].answer) correct++;
    return correct;
}

export function findMistakes(questions: Question[], answers: Answers): Mistake[] {
    const mistakes: Mistake[] = [];
    for (let index = 0; index < questions.length; index++) {
        const chosen = answers[index];
        if (chosen !== undefined && chosen >= 0 && questions[index].answer != null && chosen !== questions[index].answer) mistakes.push({ index, question: questions[index], chosen });
    }
    return mistakes;
}

export function resultTitle(percent: number, passPercent: number): string {
    if (percent >= 80) return 'Outstanding!';
    if (percent >= passPercent) return 'Nice work';
    if (percent >= 40) return 'Getting there';
    return 'Keep going';
}
