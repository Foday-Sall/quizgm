import type { Question } from '@/data/questions';
import { findTopic } from '@/data/subjects';
import { readPaperCache, roundQuestions } from '@/lib/papers';
import { draftKey } from '@/lib/quiz';
import type { Topic } from '@/types/topic';

export type QuizMode = 'topic' | 'past-paper' | 'practice';

export interface QuizRoute {
    subject: string;
    topic: Topic | undefined;
    mode: QuizMode;
    isPastPaper: boolean;
    title: string;
    backHref: string;
    backLabel: string;
    draftKey: string;
    paperId: number | null;
    /** The paper round to play, or null for a practice or topic quiz (random questions). */
    source: Question[] | null;
}

/** Everything the quiz needs from the URL, read once. Parsing the cached paper is the costly part. */
export function readQuizRoute(subject: string, search: string): QuizRoute {
    const params = new URLSearchParams(search);
    const topic = findTopic(params.get('topic') ?? '');
    const isPastPaper = params.get('mode') === 'past-paper';
    const mode: QuizMode = isPastPaper ? 'past-paper' : topic ? 'topic' : 'practice';

    const paperId = params.get('paper') ?? '';
    const paper = isPastPaper && paperId ? readPaperCache(paperId) : null;
    const total = paper?.questions.length ?? 0;
    const size = Number(params.get('count')) || 0;
    const start = Math.max(1, Number(params.get('start')) || 1);
    const isRound = paper !== null && (start > 1 || (size > 0 && size < total));
    const end = size > 0 ? Math.min(start + size - 1, total) : total;

    const fromTab = params.get('from') === 'quiz' || isPastPaper ? 'quiz' : 'home';
    const paperTitle = paper ? `Past paper ${paper.year}${isRound ? ` · Q${start}–${end}` : ''}` : 'Past paper';
    const quizId = topic?.id ?? (paper ? `paper-${paperId}${isRound ? `-q${start}-n${size}` : ''}` : mode);

    return {
        subject,
        topic,
        mode,
        isPastPaper,
        title: topic?.title ?? (isPastPaper ? paperTitle : 'Practice'),
        backHref: topic ? `/learn/${subject}?from=${fromTab}` : `/learn?tab=${fromTab}`,
        backLabel: topic ? 'Back to topics' : 'Back to Learn',
        draftKey: draftKey(subject, quizId),
        paperId: paper ? Number(paperId) : null,
        source: paper ? roundQuestions(paper.questions, start, size) : null,
    };
}
