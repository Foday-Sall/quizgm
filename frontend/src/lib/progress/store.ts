import { currentUser } from '@/lib/auth';
import { readJson, writeStored } from '@/lib/storage';
import { MAX_HEARTS } from './constants';
import { deviceExam, rememberExam } from './exam';
import { withRefill } from './refill';
import { queueSync } from './sync';
import type { LearnState } from './types';

const storageKey = () => `qx-learn:${currentUser()?.email ?? 'guest'}`;

function seed(): LearnState {
    return {
        hearts: MAX_HEARTS,
        heartsRefillFrom: null,
        xp: 0,
        streak: 0,
        lastPlayed: null,
        examSystem: deviceExam() ?? 'gabece',
        username: '',
        completed: {},
        attempts: [],
    };
}

export function saveState(s: LearnState) {
    writeStored(storageKey(), JSON.stringify(s));
    rememberExam(s.examSystem);
    queueSync(s);
}

export function loadState(): LearnState {
    const saved = readJson<Partial<LearnState>>(storageKey());
    if (!saved) {
        const fresh = seed();
        saveState(fresh);
        return fresh;
    }
    const state: LearnState = { ...seed(), ...saved, examSystem: deviceExam() ?? saved.examSystem ?? 'gabece' };
    const refilled = withRefill(state);
    if (!refilled) return state;
    saveState(refilled);
    return refilled;
}
