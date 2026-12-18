import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import {
    AuthLayout,
    CaptchaSpace,
    GoogleButton,
    iconSlotClass,
    inputClass,
    OrDivider,
    primaryButtonClass,
} from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { signIn, startGoogleSignIn } from '@/lib/auth';

// Sign-in form; the account and its session live on the WordPress server.
export default function LoginPage() {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleSubmit = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const err = await signIn(email, password);
        if (err) {
            setError(err);
            setLoading(false);
        } else {
            window.location.assign(safeNext());
        }
    };

    return (
        <AuthLayout
            title="Sign In - Quiz Gm | GABECE Practice Platform"
            description="Sign in to Quiz Gm and continue your GABECE practice with custom quizzes, past papers, and adaptive study paths."
        >
            <Card className="auth-card mx-auto w-full max-w-[420px] min-w-0 overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_0_#000]">
                <CardHeader className="auth-header items-center text-center">
                    <img
                        src="/images/android-chrome-192x192.png"
                        alt="Quiz Gm logo"
                        className="auth-logo mx-auto size-20 rounded-none border-2 border-black shadow-[4px_4px_0_0_#000]"
                    />
                    <CardTitle className="text-2xl font-black tracking-tight uppercase">Sign In</CardTitle>
                    <CardDescription>Enter your details to access your account.</CardDescription>
                </CardHeader>
                <CardContent className="auth-content">
                    <GoogleButton onClick={startGoogleSignIn} />
                    <OrDivider />

                    <form onSubmit={handleSubmit}>
                        <FieldGroup className="auth-fields flex flex-col gap-4">
                            <Field>
                                <FieldLabel htmlFor="email">Email</FieldLabel>
                                <div className="relative">
                                    <div className={iconSlotClass}>
                                        <MailIcon className="size-5" />
                                    </div>
                                    <Input
                                        id="email"
                                        type="email"
                                        placeholder="you@example.com"
                                        value={email}
                                        onChange={(e) => setEmail(e.target.value)}
                                        required
                                        className={`${inputClass} pr-4`}
                                    />
                                </div>
                            </Field>

                            <Field>
                                <div className="flex items-center justify-between">
                                    <FieldLabel htmlFor="password">Password</FieldLabel>
                                    <a href="/forgot-password" className="text-xs font-semibold underline underline-offset-4">
                                        Forgot password?
                                    </a>
                                </div>
                                <div className="relative">
                                    <div className={iconSlotClass}>
                                        <LockIcon className="size-5" />
                                    </div>
                                    <Input
                                        id="password"
                                        type={showPassword ? 'text' : 'password'}
                                        placeholder="••••••••"
                                        value={password}
                                        onChange={(e) => setPassword(e.target.value)}
                                        required
                                        className={`${inputClass} pr-10`}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword((s) => !s)}
                                        className="absolute top-1/2 right-3 -translate-y-1/2 text-black"
                                        aria-label={showPassword ? 'Hide password' : 'Show password'}
                                    >
                                        {showPassword ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                                    </button>
                                </div>
                            </Field>

                            {error && <p className="min-w-0 text-sm break-words text-destructive">{error}</p>}

                            <CaptchaSpace />

                            <Button type="submit" disabled={loading} className={primaryButtonClass}>
                                {loading ? (
                                    <>
                                        <Spinner data-icon="inline-start" />
                                        Signing in...
                                    </>
                                ) : (
                                    'Sign In'
                                )}
                            </Button>
                        </FieldGroup>
                    </form>

                    <p className="auth-footer mt-4 text-center text-sm">
                        Don&apos;t have an account?{' '}
                        <a href="/signup" className="font-semibold underline underline-offset-4">
                            Sign Up
                        </a>
                    </p>
                </CardContent>
            </Card>
        </AuthLayout>
    );
}

/** Where to go after signing in: the ?next= path if it's a local one, otherwise /learn. */
function safeNext(): string {
    const next = new URLSearchParams(window.location.search).get('next') ?? '';
    if (!next.startsWith('/') || next.includes('\\')) return '/learn';
    const url = new URL(next, window.location.origin);
    return url.origin === window.location.origin ? url.pathname + url.search + url.hash : '/learn';
}
