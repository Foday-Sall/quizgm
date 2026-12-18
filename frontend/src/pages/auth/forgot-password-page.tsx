import { REGEXP_ONLY_DIGITS } from 'input-otp';
import { EyeIcon, EyeOffIcon, LockIcon, MailIcon } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { AuthLayout, CaptchaSpace, iconSlotClass, inputClass, primaryButtonClass } from '@/components/auth/auth-layout';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Field, FieldGroup, FieldLabel } from '@/components/ui/field';
import { Input } from '@/components/ui/input';
import { InputOTP, InputOTPGroup, InputOTPSeparator, InputOTPSlot } from '@/components/ui/input-otp';
import { Spinner } from '@/components/ui/spinner';
import { requestPasswordReset, resetPassword } from '@/lib/auth';

// Forgot password flow: the server emails a 6-digit code, then the same code and a new password reset it.
type FieldErrors = Partial<Record<'email' | 'otp' | 'password' | 'confirm', string>>;
const strong = (p: string) => p.length >= 10 && /[A-Z]/.test(p) && /[a-z]/.test(p) && /\d/.test(p);

export default function ForgotPasswordPage() {
    const [step, setStep] = useState<'request' | 'reset'>('request');
    const [email, setEmail] = useState('');
    const [otp, setOtp] = useState('');
    const [password, setPassword] = useState('');
    const [confirm, setConfirm] = useState('');
    const [show, setShow] = useState(false);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});

    const handleSendCode = async (e: FormEvent) => {
        e.preventDefault();
        setFieldErrors({});
        setLoading(true);
        const err = await requestPasswordReset(email);
        setLoading(false);
        if (err) setFieldErrors({ email: err });
        else setStep('reset');
    };

    const handleReset = async (e: FormEvent) => {
        e.preventDefault();
        setError('');
        const errs: FieldErrors = {};
        if (otp.length < 6) errs.otp = 'Enter the 6-digit code.';
        if (!strong(password)) errs.password = 'Use 10+ characters with an uppercase letter, a lowercase letter and a number.';
        if (confirm !== password) errs.confirm = 'Passwords do not match.';
        setFieldErrors(errs);
        if (Object.keys(errs).length) return;
        setLoading(true);
        const err = await resetPassword(email, otp, password);
        setLoading(false);
        if (err) setError(err);
        else window.location.assign('/login');
    };

    const passwordInput = (id: string, label: string, value: string, onChange: (v: string) => void, err?: string) => (
        <Field className="w-full">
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
                    onClick={() => setShow((s) => !s)}
                    className="absolute top-1/2 right-3 -translate-y-1/2 text-black"
                    aria-label={show ? 'Hide password' : 'Show password'}
                >
                    {show ? <EyeOffIcon className="size-5" /> : <EyeIcon className="size-5" />}
                </button>
            </div>
            {err && <p className="mt-1 text-sm font-semibold text-destructive">{err}</p>}
        </Field>
    );

    return (
        <AuthLayout
            title="Quiz Gm - Forgot Password"
            description="Reset your Quiz Gm account password to get back to your GABECE practice quizzes and study paths."
        >
            <Card className="w-full max-w-sm rounded-none border-2 border-black shadow-[6px_6px_0_0_#000]">
                {step === 'request' ? (
                    <>
                        <CardHeader>
                            <CardTitle className="text-2xl font-black tracking-tight uppercase">Forgot Password</CardTitle>
                            <CardDescription>Enter your email and we&apos;ll send you a reset code.</CardDescription>
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleSendCode}>
                                <FieldGroup className="flex flex-col gap-4">
                                    <Field>
                                        <FieldLabel htmlFor="email">Email</FieldLabel>
                                        <div className="relative">
                                            <div className={iconSlotClass}>
                                                <MailIcon className="size-5" />
                                            </div>
                                            <Input
                                                id="email"
                                                type="email"
                                                value={email}
                                                onChange={(e) => setEmail(e.target.value)}
                                                required
                                                placeholder="you@example.com"
                                                className={`${inputClass} pr-4`}
                                            />
                                        </div>
                                        {fieldErrors.email && (
                                            <p className="mt-1 text-sm font-semibold text-destructive">{fieldErrors.email}</p>
                                        )}
                                    </Field>
                                    <CaptchaSpace />
                                    <Button type="submit" disabled={loading} className={primaryButtonClass}>
                                        {loading ? (
                                            <>
                                                <Spinner data-icon="inline-start" />
                                                Sending...
                                            </>
                                        ) : (
                                            'Send Reset Code'
                                        )}
                                    </Button>
                                </FieldGroup>
                            </form>
                            <p className="mt-4 text-center text-sm">
                                Remembered it?{' '}
                                <a href="/login" className="font-semibold underline underline-offset-4">
                                    Sign In
                                </a>
                            </p>
                        </CardContent>
                    </>
                ) : (
                    <>
                        <CardHeader>
                            <div className="flex items-start justify-between gap-3">
                                <div>
                                    <CardTitle className="text-2xl font-black tracking-tight uppercase">Reset Password</CardTitle>
                                    <CardDescription>
                                        Enter the 6-digit code sent to <span className="font-semibold">{email}</span>.
                                    </CardDescription>
                                </div>
                                <Button
                                    type="button"
                                    variant="outline"
                                    onClick={() => {
                                        setError('');
                                        setFieldErrors({});
                                        setStep('request');
                                    }}
                                    className="h-9 rounded-none border-2 border-black px-3 text-xs font-bold uppercase shadow-[3px_3px_0_0_#000] transition-all hover:brightness-95 active:translate-x-[3px] active:translate-y-[3px] active:shadow-none"
                                >
                                    Back
                                </Button>
                            </div>
                            {error && <p className="mt-2 text-sm font-semibold text-destructive">{error}</p>}
                        </CardHeader>
                        <CardContent>
                            <form onSubmit={handleReset} className="flex flex-col items-center gap-6">
                                <div className="flex flex-col items-center gap-2">
                                    <InputOTP maxLength={6} pattern={REGEXP_ONLY_DIGITS} value={otp} onChange={setOtp}>
                                        <InputOTPGroup>
                                            {[0, 1, 2].map((i) => (
                                                <InputOTPSlot
                                                    key={i}
                                                    index={i}
                                                    className="size-12 rounded-xl border-2 border-black text-lg"
                                                />
                                            ))}
                                        </InputOTPGroup>
                                        <InputOTPSeparator />
                                        <InputOTPGroup>
                                            {[3, 4, 5].map((i) => (
                                                <InputOTPSlot
                                                    key={i}
                                                    index={i}
                                                    className="size-12 rounded-xl border-2 border-black text-lg"
                                                />
                                            ))}
                                        </InputOTPGroup>
                                    </InputOTP>
                                    {fieldErrors.otp && <p className="text-sm font-semibold text-destructive">{fieldErrors.otp}</p>}
                                </div>
                                {passwordInput('password', 'New Password', password, setPassword, fieldErrors.password)}
                                {passwordInput('confirm', 'Confirm Password', confirm, setConfirm, fieldErrors.confirm)}
                                <Button type="submit" disabled={loading} className={primaryButtonClass}>
                                    {loading ? (
                                        <>
                                            <Spinner data-icon="inline-start" />
                                            Resetting...
                                        </>
                                    ) : (
                                        'Reset Password'
                                    )}
                                </Button>
                            </form>
                        </CardContent>
                    </>
                )}
            </Card>
        </AuthLayout>
    );
}
