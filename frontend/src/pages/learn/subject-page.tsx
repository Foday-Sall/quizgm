import { useParams } from 'react-router';
import { useState } from 'react';
import { BackButton } from '@/components/learn/back-button';
import { topicsFor } from '@/data/subjects';
import { usePageMeta } from '@/hooks/use-page-meta';
import { currentUser } from '@/lib/auth';
import { loadState } from '@/lib/progress';
import '@/styles/app.css';
import styles from './subject-page.module.css';

const SUBJECT_TITLES: Record<string, string> = {
    english: 'English',
    maths: 'Mathematics',
    science: 'Science',
    physics: 'Physics',
    biology: 'Biology',
    chemistry: 'Chemistry',
    geography: 'Geography',
    ses: 'Social & Environmental Studies',
    agriculture: 'Agriculture',
};

const STAR = 'M12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2';

function offsetFor(index: number): number {
    const c = index % 8;
    const level = c <= 2 ? c : c <= 6 ? 4 - c : c - 8;
    return level * 40;
}

export default function SubjectPage() {
    const { subject: raw = '' } = useParams();
    const subject = raw === 'agric' ? 'agriculture' : raw;
    const title = SUBJECT_TITLES[subject] ?? 'Subject';
    const [state] = useState(loadState);
    usePageMeta(`${title} - Quiz Gm`, `${title} topics and quizzes.`);
    if (!currentUser()) {
        location.replace('/login');
        return null;
    }
    if (!SUBJECT_TITLES[subject]) {
        location.replace('/learn');
        return null;
    }
    const fromTab = new URLSearchParams(location.search).get('from') === 'quiz' ? 'quiz' : 'home';
    const topics = topicsFor(subject);
    // A topic unlocks when the one before it is passed (60%+); the first is always open.
    const items = topics.map((topic, i) => ({
        topic,
        completed: (state.completed[topic.id] ?? 0) >= 60,
        unlocked: i === 0 || (state.completed[topics[i - 1].id] ?? 0) >= 60,
    }));
    const currentId = items.find((i) => i.unlocked && !i.completed)?.topic.id;
    const href = (id: string) => `/learn/${subject}/quiz?topic=${encodeURIComponent(id)}&from=${fromTab}`;

    return (
        <div className="min-h-screen bg-white">
            <div className="mx-auto max-w-[600px] px-0 py-8">
                <BackButton href={`/learn?tab=${fromTab}`} />
                <div className={`${styles.root} contents`}>
                    <div className={styles.topicPath}>
                        <div className={styles.pathBanner}>
                            <h2>{title}</h2>
                            <p>
                                {items.length} topic{items.length === 1 ? '' : 's'}
                            </p>
                        </div>
                        <div className={styles.pathNodes}>
                            {items.map((item, index) => (
                                <div key={item.topic.id} className={styles.nodeRow} style={{ right: offsetFor(index) }}>
                                    {item.topic.id === currentId ? (
                                        <div className={`${styles.nodeWrap} ${styles.current}`}>
                                            <div className={styles.startBadge}>Start</div>
                                            <a
                                                href={href(item.topic.id)}
                                                className={`${styles.nodeBtn} ${styles.nodeCurrent}`}
                                                aria-label={`Start ${item.topic.title}`}
                                            >
                                                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                    <polygon points={STAR} />
                                                </svg>
                                            </a>
                                        </div>
                                    ) : item.completed ? (
                                        <a
                                            href={href(item.topic.id)}
                                            className={`${styles.nodeBtn} ${styles.nodeCompleted}`}
                                            aria-label={`${item.topic.title} — completed`}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3">
                                                <polyline points="20 6 9 17 4 12" />
                                            </svg>
                                        </a>
                                    ) : item.unlocked ? (
                                        <a
                                            href={href(item.topic.id)}
                                            className={`${styles.nodeBtn} ${styles.nodeUnlocked}`}
                                            aria-label={item.topic.title}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <polygon points={STAR} />
                                            </svg>
                                        </a>
                                    ) : (
                                        <div
                                            className={`${styles.nodeBtn} ${styles.nodeLocked}`}
                                            aria-label={`${item.topic.title} — locked`}
                                        >
                                            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5">
                                                <rect x="5" y="11" width="14" height="10" rx="2" />
                                                <path d="M8 11V7a4 4 0 0 1 8 0v4" />
                                            </svg>
                                        </div>
                                    )}
                                    <p className={styles.nodeLabel}>{item.topic.title}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}
