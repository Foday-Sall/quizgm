import { startTransition, useEffect, useState } from 'react';
import signOutSvg from '@/assets/icons/signout.svg';
import { ConfirmDialog } from '@/components/confirm-dialog';
import { OutOfHearts } from '@/components/learn/quiz/out-of-hearts';
import { useHeartCountdown } from '@/hooks/use-heart-countdown';
import { usePageMeta } from '@/hooks/use-page-meta';
import { currentUser } from '@/lib/auth';
import { type LearnState, loadState, pullState, saveState } from '@/lib/progress';
import '@/styles/app.css';
import styles from './learn-page.module.css';
import { BottomNav } from './shell/bottom-nav';
import { LearnHeader } from './shell/learn-header';
import { TabPanel } from './shell/tab-panel';
import { HomeTab, isTab, LeagueTab, prefetchAllTabs, ProfileTab, QuizTab, type Tab } from './shell/tabs';

function initialTab(): Tab {
    const requested = new URLSearchParams(location.search).get('tab');
    return isTab(requested) ? requested : 'home';
}

export default function LearnPage() {
    const user = currentUser();
    const [tab, setTab] = useState<Tab>(initialTab);
    const [visited, setVisited] = useState<ReadonlySet<Tab>>(() => new Set([tab]));
    const [state, setState] = useState<LearnState>(loadState);
    const [confirmSignOut, setConfirmSignOut] = useState(false);
    const [heartsModal, setHeartsModal] = useState(false);
    const refillSeconds = useHeartCountdown(heartsModal);
    usePageMeta('Learn - Quiz Gm', 'Practise WASSCE and GABECE questions, track your progress and climb the league.');

    useEffect(() => {
        void pullState().then(setState);
    }, []);

    // Fetch the other tabs once the first screen is up, so switching is instant.
    useEffect(() => {
        if (!window.requestIdleCallback) {
            const id = window.setTimeout(prefetchAllTabs, 300);
            return () => window.clearTimeout(id);
        }
        const id = window.requestIdleCallback(prefetchAllTabs);
        return () => window.cancelIdleCallback(id);
    }, []);

    if (!user) {
        location.replace('/login');
        return null;
    }

    const update = (s: LearnState) => {
        saveState(s);
        setState({ ...s });
    };
    const switchTab = (next: Tab) => {
        startTransition(() => setTab(next));
        setVisited((prev) => (prev.has(next) ? prev : new Set(prev).add(next)));
        history.replaceState(null, '', next === 'home' ? '/learn' : `/learn?tab=${next}`);
        window.scrollTo({ top: 0 });
    };
    const checkHeartsBeforePlay = () => {
        if (state.hearts > 0) return true;
        setHeartsModal(true);
        return false;
    };
    const displayName = state.username ? `@${state.username}` : user.name;

    return (
        <div className={`${styles.root} contents`}>
            <div className="learn-app min-h-screen bg-[#fffcf8] font-['Plus_Jakarta_Sans',system-ui,sans-serif]">
                <div className="mx-auto max-w-[1200px] px-5 pb-[calc(96px+1.25rem)] max-sm:px-[14px] md:pb-28">
                    <LearnHeader name={user.name} state={state} onSignOut={() => setConfirmSignOut(true)} />
                    <main className="pt-5">
                        {visited.has('home') && (
                            <TabPanel hidden={tab !== 'home'}>
                                <HomeTab state={state} name={user.name} checkHeartsBeforePlay={checkHeartsBeforePlay} />
                            </TabPanel>
                        )}
                        {visited.has('quiz') && (
                            <TabPanel hidden={tab !== 'quiz'}>
                                <QuizTab state={state} />
                            </TabPanel>
                        )}
                        {visited.has('league') && (
                            <TabPanel hidden={tab !== 'league'}>
                                <LeagueTab state={state} displayName={displayName} />
                            </TabPanel>
                        )}
                        {visited.has('profile') && (
                            <TabPanel hidden={tab !== 'profile'}>
                                <ProfileTab state={state} name={user.name} onChange={update} />
                            </TabPanel>
                        )}
                    </main>
                </div>

                <BottomNav active={tab} onSelect={switchTab} />

                {confirmSignOut && (
                    <ConfirmDialog
                        title="Sign out?"
                        body="Your progress stays saved on this device."
                        confirmLabel="Sign out"
                        danger
                        icon={<img src={signOutSvg} alt="" aria-hidden="true" draggable={false} className="size-16" />}
                        onCancel={() => setConfirmSignOut(false)}
                        onConfirm={() => location.assign('/logout')}
                    />
                )}

                {heartsModal && (
                    <OutOfHearts
                        countdown={refillSeconds}
                        hearts={Math.max(0, state.hearts)}
                        backLabel="I'll wait"
                        onBack={() => setHeartsModal(false)}
                        onPlay={() => setHeartsModal(false)}
                    />
                )}
            </div>
        </div>
    );
}
