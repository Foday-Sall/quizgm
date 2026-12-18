import { useEffect, useRef, useState } from 'react';
import { type Question } from '@/data/questions';
import { useTimeouts } from '@/hooks/use-timeouts';
import { api } from '@/lib/api';
import { pctOf } from '@/lib/format';
import { loadState, PASS_PERCENT, recordAttempt, spendHeart, XP_PER_CORRECT } from '@/lib/progress';
import {
    type Answers,
    awardBadge,
    clearDraft,
    countCorrect,
    forgetStart,
    freshLifelines,
    QUESTION_COUNT,
    saveDraftProgress,
    saveDraftQuestions,
    startOrResume,
    STREAK_MILESTONES,
} from '@/lib/quiz';
import { playSound, preloadSounds } from '@/lib/sounds';
import type { QuizRoute } from './quiz-route';

export interface QuizResult { score: number; total: number; ungraded: number; accuracy: number; xpEarned: number; passed: boolean }
export interface StreakToast { title: string; run: number }
interface CheckReply { correct: boolean | null; answer: number | null; explanation: string }

const NEXT_AFTER_CORRECT_MS = 1000;
const NEXT_AFTER_WRONG_MS = 1200;
const TOAST_MS = 3200;
const CONFETTI_MS = 4000;
const pick = <T,>(items: readonly T[]) => items[Math.floor(Math.random() * items.length)];
/** Topic questions arrive with their answer key, so the phone can check a choice without asking the server. */
const answerKnown = (item: Question, paper: boolean) => !paper && item.answer !== undefined;
const checkLocally = (item: Question, choice: number): CheckReply => ({ correct: typeof item.answer !== 'number' ? null : choice === item.answer, answer: item.answer ?? null, explanation: item.explanation ?? '' });

/** Game state; answer keys arrive only after a choice is checked or the round is graded. */
export function useQuizGame(route: QuizRoute) {
    const later = useTimeouts();
    const [status, setStatus] = useState<'loading' | 'started' | 'resumed' | 'out-of-hearts' | 'empty'>('loading');
    const [questions, setQuestions] = useState<Question[]>([]);
    const [index, setIndex] = useState(0);
    const [selected, setSelected] = useState<Answers>([]);
    const [hearts, setHearts] = useState(0);
    const [wild, setWild] = useState(freshLifelines());
    const [hidden, setHidden] = useState<ReadonlySet<number>>(new Set());
    const [outOfHearts, setOutOfHearts] = useState(false);
    const [streakRun, setStreakRun] = useState(0);
    const [toast, setToast] = useState<StreakToast | null>(null);
    const [result, setResult] = useState<QuizResult | null>(null);
    const [dayStreak, setDayStreak] = useState<number | null>(null);
    const [confetti, setConfetti] = useState(false);
    const [checking, setChecking] = useState(false);
    const [isFinishing, setIsFinishing] = useState(false);
    const [message, setMessage] = useState('');
    const finishing = useRef(false);
    const restoredIndex = useRef(-1);

    useEffect(preloadSounds, []);
    const questionsPath = route.isPastPaper ? '/quiz/questions' : '/quiz/practice';
    useEffect(() => {
        let active = true;
        const load = async () => {
            if (route.isPastPaper && !route.source) {
                setStatus('empty');
                setMessage('Open this paper again from the past papers list.');
                return;
            }
            try {
                const source = route.source ?? await api<Question[]>(`${questionsPath}?subject=${encodeURIComponent(route.subject)}${route.topic ? `&topic=${encodeURIComponent(route.topic.id)}` : ''}&count=${QUESTION_COUNT}`);
                if (!active) return;
                const started = startOrResume(route.draftKey, source);
                setStatus(started.status);
                if ('draft' in started) {
                    setQuestions(started.draft.questions);
                    setIndex(started.draft.index);
                    setSelected(started.draft.selected);
                    setHearts(started.draft.hearts);
                    setWild(started.draft.wild);
                } else if (started.status === 'out-of-hearts') {
                    setOutOfHearts(true);
                    setHearts(loadState().hearts);
                }
            } catch {
                if (active) { setStatus('empty'); setMessage('Could not load questions. Check your connection and try again.'); }
            }
        };
        void load();
        return () => { active = false; forgetStart(route.draftKey); };
    }, [route.draftKey, route.subject, route.topic, route.source]);

    useEffect(() => {
        if (result || outOfHearts || !questions.length || status === 'loading') return;
        saveDraftProgress(route.draftKey, { index, selected, hearts, wild, savedAt: Date.now() });
    }, [route.draftKey, questions.length, index, selected, hearts, wild, result, outOfHearts, status]);

    const question = questions[index];
    const answered = selected[index] !== undefined;
    const finished = result !== null;
    const canAct = Boolean(question) && !answered && !finished && !checking && !isFinishing;

    const finish = async (answers: Answers) => {
        if (finishing.current || !questions.length) return;
        finishing.current = true;
        setIsFinishing(true);
        setChecking(true);
        const provisionalScore = countCorrect(questions, answers);
        const total = questions.filter((item) => item.answer !== null).length;
        let saved: Awaited<ReturnType<typeof recordAttempt>>;
        try {
            saved = await recordAttempt({
            subject: route.subject,
            topicId: route.topic?.id,
            title: route.title,
            mode: route.mode,
            score: provisionalScore,
            totalQuestions: total,
        }, {
            kind: route.isPastPaper ? 'paper' : 'topic',
            paperId: route.paperId,
            questionIds: questions.map((item) => item.id),
            answers,
        });
        } catch {
            const fallback = pctOf(provisionalScore, total);
            setResult({ score: provisionalScore, total, ungraded: 0, accuracy: fallback, xpEarned: 0, passed: fallback >= PASS_PERCENT });
            setMessage('Your result could not be saved. Check your connection.');
            setIsFinishing(false);
            setChecking(false);
            return;
        }
        const score = saved.score;
        const accuracy = pctOf(score, saved.total);
        setQuestions((current) => current.map((item, i) => ({ ...item, ...(saved.questions?.[i] ?? {}) })));
        clearDraft(route.draftKey);
        setResult({ score, total: saved.total, ungraded: saved.ungradedCount, accuracy, xpEarned: score * XP_PER_CORRECT, passed: accuracy >= PASS_PERCENT });
        if (saved.streakIncreased) setDayStreak(saved.state.streak);
        if (accuracy >= PASS_PERCENT) {
            playSound('win', 0.4);
            setConfetti(true);
            later(() => setConfetti(false), CONFETTI_MS);
        }
        setChecking(false);
    };

    const advance = (answers: Answers, delay: number) => {
        later(() => {
            setMessage('');
            if (index + 1 >= questions.length) { void finish(answers); return; }
            setIndex(index + 1);
            setHidden(new Set());
        }, delay);
    };

    useEffect(() => {
        const savedChoice = selected[index];
        const current = questions[index];
        if (status !== 'resumed' || savedChoice === undefined || !current || checking || restoredIndex.current === index) return;
        restoredIndex.current = index;
        if (savedChoice === -2 || current.answer === null) {
            advance(selected, 0);
            return;
        }
        if (typeof current.answer === 'number') {
            if (savedChoice !== current.answer && hearts <= 0) void finish(selected);
            else advance(selected, 0);
            return;
        }
        later(() => {
            setChecking(true);
            void api<CheckReply>('/quiz/check', {
                method: 'POST',
                body: { kind: route.isPastPaper ? 'paper' : 'topic', paperId: route.paperId, subject: route.subject, topicId: route.topic?.id ?? '', questionId: current.id, choice: savedChoice },
            }).then((check) => {
                setQuestions((items) => items.map((item, i) => i === index ? { ...item, answer: check.answer, explanation: check.explanation } : item));
                if (!check.correct && hearts <= 0) later(() => void finish(selected), NEXT_AFTER_WRONG_MS);
                else advance(selected, check.correct ? NEXT_AFTER_CORRECT_MS : NEXT_AFTER_WRONG_MS);
            }).catch(() => setMessage('Could not restore this answer. Check your connection and try again.')).finally(() => setChecking(false));
        }, 0);
        // The saved answer is incomplete until the server returns its result.
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [status, index, selected, questions, checking]);

    const celebrate = (run: number) => {
        const { sound, volume, titles } = STREAK_MILESTONES[run];
        awardBadge(`streak-${run}`);
        setToast({ title: pick(titles), run });
        later(() => setToast(null), TOAST_MS);
        later(() => playSound(sound, volume, 0.96 + Math.random() * 0.08), 140);
    };

    const select = async (choice: number) => {
        if (!canAct || !question) return;
        setChecking(true);
        setMessage('');
        try {
            const check = answerKnown(question, Boolean(route.isPastPaper)) ? checkLocally(question, choice) : await api<CheckReply>('/quiz/check', {
                method: 'POST',
                body: { kind: route.isPastPaper ? 'paper' : 'topic', paperId: route.paperId, subject: route.subject, topicId: route.topic?.id ?? '', questionId: question.id, choice },
            });
            setQuestions((current) => current.map((item, i) => i === index ? { ...item, answer: check.answer, explanation: check.explanation } : item));
            const answers = [...selected];
            answers[index] = choice;
            setSelected(answers);
            if (check.correct) {
                const run = streakRun + 1;
                setStreakRun(run);
                playSound('correct');
                if (run in STREAK_MILESTONES) celebrate(run);
                setChecking(false);
                advance(answers, NEXT_AFTER_CORRECT_MS);
                return;
            }
            if (check.correct === null) {
                setMessage('The supplied source has no answer key for this question, so it will not count toward your score.');
                setChecking(false);
                advance(answers, NEXT_AFTER_CORRECT_MS);
                return;
            }
            setStreakRun(0);
            const left = spendHeart();
            setHearts(left);
            playSound('wrong');
            setChecking(false);
            if (left <= 0) later(() => void finish(answers), NEXT_AFTER_WRONG_MS);
            else advance(answers, NEXT_AFTER_WRONG_MS);
        } catch {
            setChecking(false);
            setMessage('Could not check that answer. Check your connection and try again.');
        }
    };

    const skip = () => {
        if (!canAct || !question || wild.skip < 1) return;
        const answers = [...selected];
        answers[index] = -2;
        setSelected(answers);
        setWild({ ...wild, skip: wild.skip - 1 });
        setStreakRun(0);
        playSound('correct');
        advance(answers, NEXT_AFTER_CORRECT_MS);
    };

    const halve = async () => {
        if (!canAct || !question || wild.half < 1) return;
        if (question.answer === null) {
            setMessage('50:50 is unavailable because the supplied source has no answer key for this question.');
            return;
        }
        setChecking(true);
        try {
            const reply = await api<{ choices: number[] }>('/quiz/half', {
                method: 'POST',
                body: { kind: route.isPastPaper ? 'paper' : 'topic', paperId: route.paperId, subject: route.subject, topicId: route.topic?.id ?? '', questionId: question.id },
            });
            setHidden(new Set([...hidden, ...reply.choices]));
            setWild({ ...wild, half: wild.half - 1 });
            playSound('pop');
        } catch { setMessage('Could not use that lifeline. Check your connection and try again.'); }
        setChecking(false);
    };

    const restart = async () => {
        if (loadState().hearts <= 0) { setResult(null); setOutOfHearts(true); return; }
        try {
            // A graded paper round is closed on the server, so ask it to serve the paper again before replaying.
            if (route.source && route.paperId) await api(`/papers/paper-questions?subject=${encodeURIComponent(route.subject)}&paper=${route.paperId}`);
            const next = route.source ?? await api<Question[]>(`${questionsPath}?subject=${encodeURIComponent(route.subject)}${route.topic ? `&topic=${encodeURIComponent(route.topic.id)}` : ''}&count=${QUESTION_COUNT}`);
            if (!next.length) return;
            saveDraftQuestions(route.draftKey, next);
            setQuestions(next);
            setHearts(spendHeart());
            setIndex(0); setSelected([]); setHidden(new Set()); setWild(freshLifelines()); setStreakRun(0); setToast(null); setResult(null); setOutOfHearts(false); setStatus('started'); finishing.current = false; setIsFinishing(false);
        } catch { setMessage('Could not load another quiz. Check your connection and try again.'); }
    };

    return {
        status, questions, index, question, selected, answered, finished, hearts, wild, hidden, canAct,
        outOfHearts, toast, result, dayStreak, message, checking,
        dismissDayStreak: () => setDayStreak(null), confetti, select, skip, halve, restart,
    };
}
