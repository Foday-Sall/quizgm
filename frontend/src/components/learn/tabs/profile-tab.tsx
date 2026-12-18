import { ArrowUpRight, BookOpen, Camera, CheckCircle2, Flame, Heart, MessageCircle, Save, Sparkles, Star, Trash2, X } from 'lucide-react';
import { type ChangeEvent, type ReactNode, useRef, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/hooks/use-toast';
import { ApiError, sessionUser } from '@/lib/api';
import { userMessage } from '@/lib/network';
import { photoProblem, removePhoto, uploadPhoto } from '@/lib/profile';
import { PickerSheet } from '@/components/picker-sheet';
import { EXAM_LABELS, type ExamSystem } from '@/data/subjects';
import { type LearnState } from '@/lib/progress';
import styles from './profile-tab.module.css';

export const FIELD =
    'min-w-0 border-2 border-[#050505] rounded-[8px] shadow-[3px_3px_0_#050505] focus-visible:border-[#4d61ff] focus-visible:shadow-[4px_4px_0_#4d61ff] focus-visible:-translate-x-[2px] focus-visible:-translate-y-[2px] transition-all';

export const LABEL = 'text-[11px] font-extrabold uppercase tracking-wider text-[#050505]';

function StatCard({ icon, value, label, cls }: { icon: ReactNode; value: ReactNode; label: string; cls: string }) {
    return (
        <div className={`flex items-center gap-2 rounded-[8px] border-2 border-[#050505] p-2.5 ${cls}`}>
            {icon}
            <div className="text-left">
                <div className="text-lg font-extrabold leading-none text-[#050505]">{value}</div>
                <div className="text-xs font-extrabold uppercase tracking-wider text-[#4a4a4a]">{label}</div>
            </div>
        </div>
    );
}

export function ProfileTab({ state, name, onChange }: { state: LearnState; name: string; onChange: (s: LearnState) => void }) {
    const editName = name;
    const [editUsername, setEditUsername] = useState(state.username);
    const editPhone = '';
    const [saveStatus, setSaveStatus] = useState<'idle' | 'success' | 'error'>('idle');
    const toast = useToast();
    const [examOpen, setExamOpen] = useState(false);
    const [statusMsg, setStatusMsg] = useState('');
    const [avatarUrl, setAvatarUrl] = useState<string | null>(sessionUser()?.avatarUrl ?? null);
    const [photoBusy, setPhotoBusy] = useState(false);
    const photoInput = useRef<HTMLInputElement>(null);

    const reportPhotoError = (error: unknown) => {
        toast.show(error instanceof ApiError ? error.message : userMessage(error));
    };

    const onPhotoChosen = async (event: ChangeEvent<HTMLInputElement>) => {
        const file = event.target.files?.[0];
        event.target.value = ''; // so choosing the same file again still fires onChange
        if (!file) return;

        const problem = photoProblem(file);
        if (problem) {
            toast.show(problem);
            return;
        }

        setPhotoBusy(true);
        try {
            const user = await uploadPhoto(file);
            setAvatarUrl(user.avatarUrl ?? null);
            toast.show('Profile photo updated');
        } catch (error) {
            reportPhotoError(error);
        } finally {
            setPhotoBusy(false);
        }
    };

    const onPhotoRemoved = async () => {
        setPhotoBusy(true);
        try {
            const user = await removePhoto();
            setAvatarUrl(user.avatarUrl ?? null);
            toast.show('Profile photo removed');
        } catch (error) {
            reportPhotoError(error);
        } finally {
            setPhotoBusy(false);
        }
    };
    const save = () => {
        if (editUsername && !/^[a-z0-9_]{3,20}$/.test(editUsername)) {
            setSaveStatus('error');
            setStatusMsg('Username must be 3–20 lowercase letters, numbers, or underscores.');
            return;
        }
        onChange({ ...state, username: editUsername });
        setSaveStatus('success');
        setStatusMsg('Profile updated');
        toast.show('Profile updated');
    };

    return (
        <div className={`${styles.root} contents`}>
            <div className="space-y-6">
                <div className="grid grid-cols-1 gap-5 md:grid-cols-[340px_1fr]">
                    <div className="flex flex-col items-center gap-4 rounded-[12px] border-[3px] border-[#050505] bg-white p-5 text-center shadow-[5px_5px_0_#050505]">
                        <div className="relative">
                            <div className="flex size-[130px] items-center justify-center overflow-hidden rounded-full border-[3px] border-[#050505] bg-[#fff8f3] text-white shadow-[4px_4px_0_#050505]">
                                <img
                                    src={avatarUrl ?? '/images/profile.svg'}
                                    alt={avatarUrl ? 'Your profile photo' : 'Default profile'}
                                    className="h-full w-full object-cover"
                                />
                            </div>
                        </div>
                        <div className="flex flex-wrap justify-center gap-2">
                            <input
                                ref={photoInput}
                                type="file"
                                accept="image/jpeg,image/png,image/webp"
                                className="hidden"
                                onChange={onPhotoChosen}
                            />
                            <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                disabled={photoBusy}
                                onClick={() => photoInput.current?.click()}
                            >
                                <Camera />
                                {photoBusy ? 'Saving…' : avatarUrl ? 'Change photo' : 'Add photo'}
                            </Button>
                            {avatarUrl && (
                                <Button type="button" variant="ghost" size="sm" disabled={photoBusy} onClick={onPhotoRemoved}>
                                    <Trash2 />
                                    Remove
                                </Button>
                            )}
                        </div>
                        <div>
                            <p className="text-base font-extrabold text-[#050505]">{name}</p>
                            {state.username && <p className="text-xs font-semibold text-[#4a4a4a]">@{state.username}</p>}
                        </div>
                        <div className="grid w-full grid-cols-2 gap-3 pt-2">
                            <StatCard
                                cls="bg-[#fffdf5]"
                                icon={<Star className="size-5 shrink-0 text-[#ffd700]" fill="#ffd700" />}
                                value={state.xp}
                                label="XP"
                            />
                            <StatCard
                                cls="bg-[#f5f8ff]"
                                icon={<BookOpen className="size-5 shrink-0 text-[#4d61ff]" />}
                                value={state.attempts.length}
                                label="Quizzes"
                            />
                            <StatCard
                                cls="bg-[#fff0f0]"
                                icon={<Heart className="size-5 shrink-0 text-[#ff3e00]" fill="#ff3e00" />}
                                value={state.hearts}
                                label="Hearts"
                            />
                            <div className="flex items-center gap-2 rounded-[12px] border border-[#f0d9ca] bg-[#fff8f3] p-2.5 shadow-[0_4px_12px_rgba(232,111,63,0.08)]">
                                <span
                                    className="grid size-9 shrink-0 place-items-center rounded-full bg-[#ffb46d] text-[#fffaf5] shadow-[0_5px_12px_rgba(232,111,63,0.22)]"
                                    aria-hidden="true"
                                >
                                    <Flame className="size-5" fill="currentColor" />
                                </span>
                                <div className="text-left">
                                    <div className="text-lg font-extrabold leading-none text-[#50372d]">{state.streak}</div>
                                    <div className="text-xs font-extrabold uppercase tracking-wider text-[#8b6f61]">Day streak</div>
                                </div>
                            </div>
                        </div>
                        <div className="w-full">
                            <div className="overflow-hidden rounded-[16px] border-[3px] border-[#111827] bg-[#fffdf8] text-[#111827] shadow-[5px_5px_0_#050505]">
                                <div className="border-b-2 border-[#eadfce] bg-[#fff8ef] p-3">
                                    <div className="flex items-center gap-2">
                                        <span className="grid size-8 place-items-center rounded-full bg-[#ff6a3d] text-white shadow-[0_4px_10px_rgba(255,106,61,0.25)]">
                                            <Sparkles className="size-4" />
                                        </span>
                                        <div className="text-left">
                                            <p className="text-xs font-black uppercase tracking-[0.16em] text-[#9a6a4c]">AI usage</p>
                                            <p className="text-sm font-extrabold text-[#111827]">Usage this period</p>
                                        </div>
                                    </div>
                                </div>
                                <div className="p-3">
                                    <div className="rounded-xl border border-[#eadfce] bg-white p-3 shadow-[0_4px_12px_rgba(111,79,52,0.06)]">
                                        <div className="mb-2 flex items-center justify-between gap-3">
                                            <span className="text-xs font-extrabold text-[#111827]">Free plan · today</span>
                                            <span className="rounded-full bg-[#fff1df] px-2 py-1 text-xs font-black text-[#c75a31]">
                                                20% used
                                            </span>
                                        </div>
                                        <div className="h-2 overflow-hidden rounded-full bg-[#eee5da]">
                                            <div className="h-full w-[20%] rounded-full bg-[#ffb46d]" />
                                        </div>
                                        <div className="mt-2 flex justify-end text-xs font-bold text-[#62584f]">80% remaining</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                        <a
                            className="group block w-full rounded-[12px] border-[3px] border-[#050505] bg-[#25D366] p-3 text-[#062d16] shadow-[5px_5px_0_#050505] transition hover:-translate-y-0.5 hover:shadow-[6px_6px_0_#050505]"
                            href="https://chat.whatsapp.com/LU6mrP7IWBa1ZRyC2O1HLv"
                            target="_blank"
                            rel="noreferrer"
                        >
                            <div className="flex items-center gap-3">
                                <span className="grid size-11 shrink-0 place-items-center rounded-full border-2 border-[#062d16]/20 bg-white text-[#128c3a] shadow-[0_3px_0_rgba(6,45,22,0.18)]">
                                    <MessageCircle className="size-6" fill="currentColor" strokeWidth={2.2} />
                                </span>
                                <span className="min-w-0 flex-1 text-left">
                                    <span className="flex items-center gap-1.5 text-sm font-black">
                                        <span>Join our WhatsApp group</span>
                                        <ArrowUpRight className="size-4 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                                    </span>
                                    <span className="mt-0.5 block text-[11px] font-bold text-[#062d16]/70">
                                        Free study tips, reminders, and Quiz updates.
                                    </span>
                                </span>
                            </div>
                        </a>
                    </div>

                    <div className="rounded-[12px] border-[3px] border-[#050505] bg-white p-5 shadow-[5px_5px_0_#050505]">
                        <div className={`${styles.sectionTitle} mb-4`}>Edit Profile</div>
                        <form
                            onSubmit={(e) => {
                                e.preventDefault();
                                save();
                            }}
                            className="space-y-4"
                        >
                            <div className="space-y-2 rounded-[10px] border-2 border-[#e4dfd8] bg-[#faf8f5] p-3">
                                <Label className={LABEL}>Exam Path</Label>
                                <button
                                    type="button"
                                    onClick={() => setExamOpen(true)}
                                    className="flex w-full items-center justify-between rounded-[8px] border-2 border-[#966908] bg-[#f0ebe3] px-3 py-2.5 text-left text-sm font-extrabold text-[#966908]"
                                >
                                    <span>{EXAM_LABELS[state.examSystem]}</span>
                                    <span aria-hidden="true">Change</span>
                                </button>
                                {examOpen && (
                                    <PickerSheet
                                        title="Exam path"
                                        selected={state.examSystem}
                                        options={(['gabece', 'wassce'] as ExamSystem[]).map((option) => ({
                                            value: option,
                                            label: EXAM_LABELS[option],
                                            detail: option === 'wassce' ? 'Grade 12 / Senior Secondary' : 'Grade 9 / Upper Basic',
                                        }))}
                                        onSelect={(value) => onChange({ ...state, examSystem: value as ExamSystem })}
                                        onClose={() => setExamOpen(false)}
                                    />
                                )}
                                <p className="text-[11px] font-semibold text-[#6c6660]">
                                    {state.examSystem === 'wassce' ? 'Grade 12 / Senior Secondary' : 'Grade 9 / Upper Basic'}. Your Past
                                    Papers tab will follow this choice.
                                </p>
                            </div>
                            <div className="space-y-1.5">
                                <Label className={LABEL}>Full Name</Label>
                                <Input value={editName} readOnly aria-readonly="true" className={FIELD} />
                            </div>
                            <div className="space-y-1.5">
                                <Label className={LABEL}>Username</Label>
                                <Input
                                    value={editUsername}
                                    onChange={(e) => setEditUsername(e.target.value.toLowerCase())}
                                    maxLength={20}
                                    autoComplete="username"
                                    placeholder="Choose a unique @username"
                                    className={FIELD}
                                />
                                <p className="text-[11px] font-semibold text-[#6c6660]">
                                    3–20 lowercase letters, numbers, or underscores. You can change your username once every 30 days.
                                </p>
                            </div>
                            <div className="space-y-1.5">
                                <Label className={LABEL}>Phone</Label>
                                <Input
                                    value={editPhone}
                                    readOnly aria-readonly="true"
                                    placeholder="Your phone number"
                                    className={FIELD}
                                />
                            </div>
                            <Button
                                type="submit"
                                className="mt-2 h-auto w-full rounded-[8px] border-2 border-[#050505] bg-[#4d61ff] py-2.5 text-sm font-extrabold uppercase tracking-wider text-white shadow-[4px_4px_0_#050505] transition-all hover:translate-x-[-2px] hover:translate-y-[-2px] hover:bg-[#6c7dff] hover:shadow-[6px_6px_0_#050505] active:translate-x-0 active:translate-y-0 active:shadow-[2px_2px_0_#050505]"
                            >
                                <Save className="mr-2 size-4" /> Save Changes
                            </Button>
                            {saveStatus !== 'idle' && (
                                <div
                                    role="status"
                                    className={`flex items-start gap-3 rounded-[8px] border-2 p-3 text-sm font-semibold ${saveStatus === 'success' ? 'border-emerald-500 bg-emerald-50 text-emerald-700' : 'border-red-500 bg-red-50 text-red-700'}`}
                                >
                                    <CheckCircle2 className="mt-0.5 size-5 shrink-0" />
                                    <p className="min-w-0 flex-1 leading-snug">{statusMsg}</p>
                                    <button
                                        type="button"
                                        onClick={() => setSaveStatus('idle')}
                                        className="-mt-1 -mr-1 shrink-0 rounded-lg p-1 opacity-60 hover:opacity-100"
                                        aria-label="Dismiss"
                                    >
                                        <X className="size-4" />
                                    </button>
                                </div>
                            )}
                        </form>
                    </div>
                </div>
            </div>
        </div>
    );
}
