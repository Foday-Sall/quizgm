import type { Topic } from '@/types/topic';
import { ENGLISH_TOPICS } from './english';
import { MATHS_TOPICS } from './maths';
import { SCIENCE_TOPICS } from './science';
import { SES_TOPICS } from './ses';
import { AGRICULTURE_TOPICS } from './agriculture';

export const TOPICS: readonly Topic[] = [...ENGLISH_TOPICS, ...MATHS_TOPICS, ...SCIENCE_TOPICS, ...SES_TOPICS, ...AGRICULTURE_TOPICS];

const byOrder = (a: Topic, b: Topic) => a.order - b.order;

/** Topics per subject, sorted once at load so each lookup is O(1). */
export const TOPICS_BY_SUBJECT: ReadonlyMap<string, readonly Topic[]> = new Map([
    ['english', [...ENGLISH_TOPICS].sort(byOrder)],
    ['maths', [...MATHS_TOPICS].sort(byOrder)],
    ['science', [...SCIENCE_TOPICS].sort(byOrder)],
    ['ses', [...SES_TOPICS].sort(byOrder)],
    ['agriculture', [...AGRICULTURE_TOPICS].sort(byOrder)],
]);

export const TOPIC_BY_ID: ReadonlyMap<string, Topic> = new Map(TOPICS.map((topic) => [topic.id, topic]));
