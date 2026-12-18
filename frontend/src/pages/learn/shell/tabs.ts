import houseIcon from '@/assets/icons/nav/house.svg';
import profileIcon from '@/assets/icons/nav/profile.svg';
import quizIcon from '@/assets/icons/nav/quiz.svg';
import trophyIcon from '@/assets/icons/nav/trophy.svg';
import { lazy } from 'react';

export type Tab = 'home' | 'quiz' | 'league' | 'profile';

export const TABS: readonly { id: Tab; label: string; src: string }[] = [
    { id: 'home', label: 'Home', src: houseIcon },
    { id: 'quiz', label: 'Study', src: quizIcon },
    { id: 'league', label: 'League', src: trophyIcon },
    { id: 'profile', label: 'Profile', src: profileIcon },
];

const TAB_IDS = new Set<string>(TABS.map((tab) => tab.id));
export const isTab = (value: string | null): value is Tab => value !== null && TAB_IDS.has(value);

// Each tab is its own chunk. The loaders are kept so a tab can be fetched before it is opened.
const loaders = {
    home: () => import('@/components/learn/tabs/home/home-tab').then((m) => ({ default: m.HomeTab })),
    quiz: () => import('@/components/learn/tabs/quiz-tab').then((m) => ({ default: m.QuizTab })),
    league: () => import('@/components/learn/tabs/league-tab').then((m) => ({ default: m.LeagueTab })),
    profile: () => import('@/components/learn/tabs/profile-tab').then((m) => ({ default: m.ProfileTab })),
};

export const HomeTab = lazy(loaders.home);
export const QuizTab = lazy(loaders.quiz);
export const LeagueTab = lazy(loaders.league);
export const ProfileTab = lazy(loaders.profile);

export const prefetchTab = (id: Tab) => {
    void loaders[id]().catch(() => undefined);
};

export const prefetchAllTabs = () => TABS.forEach((tab) => prefetchTab(tab.id));
