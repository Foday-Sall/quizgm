import { EyeIcon, EyeOffIcon, LockIcon, MailIcon, UserIcon } from 'lucide-react';
import { type FormEvent, type ReactNode, useState } from 'react';
import { AuthLayout, CaptchaSpace, GoogleButton, iconSlotClass, inputClass, OrDivider } from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { Spinner } from '@/components/ui/spinner';
import { resendVerificationCode, signUp, startGoogleSignIn, verifyEmailCode } from '@/lib/auth';

const orangeButton =
    'h-12 w-full rounded-none border-2 border-black bg-[#ff3e00] px-6 text-base font-bold text-white uppercase shadow-[4px_4px_0_0_#000] transition-all hover:bg-[#ff6d43] active:translate-x-[4px] active:translate-y-[4px] active:shadow-none md:h-11';
const outlineButton =
    'rounded-none border-2 border-black font-bold uppercase shadow-[3px_3px_0_0_#000] transition-all hover:brightness-95 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none';

function Rule({ ok, children }: { ok: boolean; children: ReactNode }) {
    return (
        <div className="flex items-center gap-2">
            <span className={`inline-block size-2 rounded-full ${ok ? 'bg-green-600' : 'bg-gray-300'}`} />
            <span className={ok ? 'font-semibold text-green-600' : 'text-gray-500'}>{children}</span>
        </div>
    );
}

function PasswordField({
    id,
    label,
    value,
    onChange,
    show,
    onToggle,
}: {
    id: string;
    label: string;
    value: string;
    onChange: (v: string) => void;
    show: boolean;
    onToggle: () => void;
}) {
    return (
        <Field>
            <FieldLabel htmlFor={id}>{label}</FieldLabel>
            <div className="relative">
                <div className={iconSlotClass}>
                    <LockIcon className="size-5" />
                </div>
                <Input
                    id={id}
                    type={show ? 'text' : 'password'}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required
                    placeholder="••••••••"
                    className={`${inputClass} pr-10`}
                />
                <button
                    type="button"
                    onClick={onToggle}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-black"
                    aria-label={show ? 'Hide password' : 'Show password'}
                >
                    {show ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                </button>
            </div>
        </Field>
    );
}

export default function SignupPage() {
    const [step, setStep] = useState<'details' | 'password'>('details');
    const [name, setName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');
    const [signupSent, setSignupSent] = useState(false);
    const [code, setCode] = useState('');

    const hasMinLength = password.length >= 10;
    const hasUppercase = /[A-Z]/.test(password);
    const hasLowercase = /[a-z]/.test(password);
    const hasNumber = /\d/.test(password);

    const handleDetails = (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        setTimeout(() => {
            setLoading(false);
            setStep('password');
        }, 500);
    };

    const handleSignup = async (e: FormEvent) => {
        e.preventDefault();
        if (!(hasMinLength && hasUppercase && hasLowercase && hasNumber)) return setError('Password does not meet all requirements.');
        if (password !== confirmPassword) return setError('Passwords do not match.');
        setError('');
        setLoading(true);
        const err = await signUp(name, email, password);
        setLoading(false);
        if (err) return setError(err);
        setSignupSent(true);
    };

    const handleVerify = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        const err = await verifyEmailCode(email, code);
        setLoading(false);
        if (err) return setError(err);
        window.location.assign('/learn');
    };

    const handleResend = async () => {
        setError('');
        setNotice('');
        setLoading(true);
        const err = await resendVerificationCode(email);
        setLoading(false);
        if (err) setError(err);
        else setNotice('If this address needs verification, a new code has been sent.');
    };

    const googleNote = () => startGoogleSignIn();

    return (
        <AuthLayout
            title="Sign Up - Quiz Gm | Create Your Free Account"
            description="Create your free Quiz Gm account and start practising for GABECE and WASSCE."
        >
            {signupSent ? (
                <Card className="mx-auto w-full max-w-[520px] rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_0_#000]">
                    <CardHeader>
                        <CardTitle className="text-2xl font-black tracking-tight uppercase">Enter your code</CardTitle>
                        <CardDescription>If this address can be registered, we’ll send a six-digit code to {email}. It expires in 15 minutes. Existing accounts can sign in instead.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <form onSubmit={handleVerify} className="flex flex-col gap-4">
                            <Field><FieldLabel htmlFor="verify-code">Verification code</FieldLabel><Input id="verify-code" value={code} onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))} inputMode="numeric" autoComplete="one-time-code" required minLength={6} maxLength={6} placeholder="123456" className={inputClass} /></Field>
                            {error && <p className="text-sm font-semibold text-destructive">{error}</p>}
                            {notice && <p role="status" className="text-sm text-gray-600">{notice}</p>}
                            <Button type="submit" disabled={loading || code.length !== 6} className={orangeButton}>{loading ? <><Spinner data-icon="inline-start" /> Verifying...</> : 'Verify and continue'}</Button>
                        </form>
                        <button type="button" disabled={loading} onClick={handleResend} className="mt-4 font-semibold underline underline-offset-4">Resend code</button>
                        <p className="mt-3"><a href="/login" className="font-semibold underline underline-offset-4">Back to sign in</a></p>
                    </CardContent>
                </Card>
            ) : null}
            {!signupSent && (
            <Card className="mx-auto w-full max-w-[520px] min-w-0 overflow-hidden rounded-2xl border-2 border-black bg-white shadow-[6px_6px_0_0_#000]">
                {step === 'details' && (
                    <>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black tracking-tight uppercase">Create Account</CardTitle>
                            <CardDescription>Step 1 of 2 — enter your name and email.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <GoogleButton onClick={googleNote} />
                            <OrDivider className="my-4" />
                            <form onSubmit={handleDetails}>
                                <FieldGroup className="flex flex-col gap-4">
                                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                                        <Field>
                                            <FieldLabel htmlFor="name">Full Name</FieldLabel>
                                            <div className="relative">
                                                <div className={iconSlotClass}>
                                                    <UserIcon className="size-5" />
                                                </div>
                                                <Input
                                                    id="name"
                                                    value={name}
                                                    onChange={(e) => setName(e.target.value)}
                                                    required
                                                    placeholder="e.g. Zak Sall"
                                                    className={`${inputClass} pr-4`}
                                                />
                                            </div>
                                        </Field>
                                        <Field>
                                            <FieldLabel htmlFor="signup-email">Email</FieldLabel>
                                            <div className="relative">
                                                <div className={iconSlotClass}>
                                                    <MailIcon className="size-5" />
                                                </div>
                                                <Input
                                                    id="signup-email"
                                                    type="email"
                                                    value={email}
                                                    onChange={(e) => setEmail(e.target.value)}
                                                    required
                                                    placeholder="you@gmail.com"
                                                    className={`${inputClass} pr-4`}
                                                />
                                            </div>
                                        </Field>
                                    </div>
                                    {error && <p className="min-w-0 text-sm font-semibold break-words text-destructive">{error}</p>}
                                    <CaptchaSpace />
                                    <Button type="submit" disabled={loading} className={orangeButton}>
                                        {loading && <Spinner data-icon="inline-start" />}
                                        Next
                                    </Button>
                                </FieldGroup>
                            </form>
                            <p className="mt-4 text-center text-sm">
                                Already have an account?{' '}
                                <a href="/login" className="font-semibold underline underline-offset-4">
                                    Sign In
                                </a>
                            </p>
                        </CardContent>
                    </>
                )}

                {step === 'password' && (
                    <>
                        <CardHeader>
                            <div className="flex items-center justify-between">
                                <div>
                                    <CardTitle className="text-2xl font-black tracking-tight uppercase">Create Account</CardTitle>
                                    <CardDescription>Step 2 of 2 — choose a password.</CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setError('');
                                        setStep('details');
                                    }}
                                    className={`h-9 px-3 text-xs ${outlineButton}`}
                                >
                                    Back
                                </Button>
                            </div>
                            {error && <p className="mt-2 min-w-0 text-sm font-semibold break-words text-destructive">{error}</p>}
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSignup}>
                                <FieldGroup className="flex flex-col gap-4">
                                    <div className="grid grid-cols-1 gap-3.5 md:grid-cols-2">
                                        <PasswordField
                                            id="signup-password"
                                            label="Password"
                                            value={password}
                                            onChange={setPassword}
                                            show={showPassword}
                                            onToggle={() => setShowPassword((s) => !s)}
                                        />
                                        <PasswordField
                                            id="confirm"
                                            label="Confirm"
                                            value={confirmPassword}
                                            onChange={setConfirmPassword}
                                            show={showPassword}
                                            onToggle={() => setShowPassword((s) => !s)}
                                        />
                                    </div>
                                    <div className="flex flex-col gap-1 text-xs">
                                        <Rule ok={hasMinLength}>Min 10 characters</Rule>
                                        <Rule ok={hasUppercase}>Uppercase letter</Rule>
                                        <Rule ok={hasLowercase}>Lowercase letter</Rule>
                                        <Rule ok={hasNumber}>Number</Rule>
                                    </div>
                                    <div className="mt-2 flex gap-3">
                                        <Button type="submit" disabled={loading} className={orangeButton}>
                                            {loading ? (
                                                <>
                                                    <Spinner data-icon="inline-start" />
                                                    Creating...
                                                </>
                                            ) : (
                                                'Sign Up'
                                            )}
                                        </Button>
                                    </div>
                                </FieldGroup>
                            </form>
                        </CardContent>
                    </>
                )}
            </Card>
            )}
        </AuthLayout>
    );
}
