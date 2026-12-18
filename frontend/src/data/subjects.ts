import { Atom } from 'lucide-react';
import { AgricultureIcon, EnglishIcon, MathsIcon, ScienceIcon, SesIcon } from '@/components/icons/subject-icons';
import type { IconComponent } from '@/components/icons/types';
import { TOPIC_BY_ID, TOPICS_BY_SUBJECT } from '@/data/topics';
import { SubjectSlug, Topic } from '@/types/topic';

export type ExamSystem = 'gabece' | 'wassce';

export const EXAM_LABELS: Record<ExamSystem, string> = { gabece: 'GABECE', wassce: 'WASSCE' };

export interface SubjectInfo {
    name: string;
    slug: SubjectSlug;
    color: string;
    text: string;
    icon: IconComponent;
}

export const SUBJECTS: SubjectInfo[] = [
    { name: 'Maths', slug: 'maths', color: '#4d61ff', text: '#ffffff', icon: MathsIcon },
    { name: 'English', slug: 'english', color: '#ff3e00', text: '#ffffff', icon: EnglishIcon },
    { name: 'Science', slug: 'science', color: '#00e0b0', text: '#050505', icon: ScienceIcon },
    { name: 'SES', slug: 'ses', color: '#ffc800', text: '#050505', icon: SesIcon },
    { name: 'Agriculture', slug: 'agriculture', color: '#6bcf3d', text: '#ffffff', icon: AgricultureIcon },
];

export const PAPER_SUBJECTS: Record<ExamSystem, { label: string; slug: string; range: string; caption: string }[]> = {
    gabece: [
        { label: 'English', slug: 'english', range: '1999–2018', caption: 'Gambia' },
        { label: 'Maths', slug: 'maths', range: '1999–2018', caption: 'Gambia' },
        { label: 'SES', slug: 'ses', range: '1999–2018', caption: 'Gambia' },
        { label: 'Science', slug: 'science', range: '1999–2018', caption: 'Gambia' },
        { label: 'Agriculture', slug: 'agriculture', range: '1999–2026', caption: 'Objective papers' },
    ],
    wassce: [
        { label: 'English Language', slug: 'english', range: '2000–2025', caption: 'WASSCE · Core' },
        { label: 'General Mathematics', slug: 'maths', range: '2000–2025', caption: 'WASSCE · Core' },
        { label: 'Agricultural Science', slug: 'agriculture', range: '2000–2017', caption: 'WASSCE · Elective' },
        { label: 'Commerce', slug: 'commerce', range: '2000–2021', caption: 'WASSCE · Elective' },
        { label: 'Financial Accounting', slug: 'financial-accounting', range: '2000–2024', caption: 'WASSCE · Elective' },
        { label: 'Government', slug: 'government', range: '2000–2024', caption: 'WASSCE · Elective' },
        { label: 'Literature in English', slug: 'literature-in-english', range: '2000–2024', caption: 'WASSCE · Elective' },
    ],
};

const SUBJECT_BY_SLUG = new Map(SUBJECTS.map((subject) => [subject.slug as string, subject]));

export const subjectInfo = (slug: string): SubjectInfo =>
    SUBJECT_BY_SLUG.get(slug) ?? { name: slug, slug: slug as SubjectSlug, color: '#2563eb', text: '#fff', icon: Atom };

const NO_TOPICS: readonly Topic[] = [];

export const topicsFor = (slug: string): readonly Topic[] => TOPICS_BY_SUBJECT.get(slug) ?? NO_TOPICS;

export const findTopic = (id: string): Topic | undefined => TOPIC_BY_ID.get(id);
