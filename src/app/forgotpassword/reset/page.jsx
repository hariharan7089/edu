"use client"
import React, { useEffect, useRef, useState } from 'react'
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { BiLoaderCircle } from 'react-icons/bi';
import { HiOutlineEnvelope, HiOutlineKey, HiOutlineLockClosed, HiArrowLeft, HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import AuthShell, { Field, FormAlert } from '@/app/components/AuthShell';

const OTP_LENGTH = 4

/** Four single-digit boxes; typing moves forward, Backspace moves back, paste fills all. */
function OtpInput({ value, onChange }) {
    const refs = useRef([])
    const setDigit = (i, d) => {
        const next = [...value]
        next[i] = d
        onChange(next)
    }
    return (
        <div className="flex justify-between gap-3">
            {Array.from({ length: OTP_LENGTH }).map((_, i) => (
                <input
                    key={i}
                    ref={(el) => (refs.current[i] = el)}
                    inputMode="numeric"
                    autoComplete={i === 0 ? 'one-time-code' : 'off'}
                    aria-label={`Digit ${i + 1}`}
                    maxLength={1}
                    autoFocus={i === 0}
                    value={value[i] || ''}
                    onChange={(e) => {
                        const d = e.target.value.replace(/\D/g, '').slice(-1)
                        setDigit(i, d)
                        if (d && i < OTP_LENGTH - 1) refs.current[i + 1]?.focus()
                    }}
                    onKeyDown={(e) => {
                        if (e.key === 'Backspace' && !value[i] && i > 0) refs.current[i - 1]?.focus()
                    }}
                    onPaste={(e) => {
                        const digits = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, OTP_LENGTH)
                        if (!digits) return
                        e.preventDefault()
                        onChange(digits.split(''))
                        refs.current[Math.min(digits.length, OTP_LENGTH) - 1]?.focus()
                    }}
                    className="input h-14 w-full max-w-[72px] text-center text-2xl font-bold tabular-nums"
                />
            ))}
        </div>
    )
}

function Steps({ step }) {
    const labels = ['Email', 'Code', 'New password']
    return (
        <ol className="mb-8 flex items-center gap-2">
            {labels.map((label, i) => (
                <li key={label} className="flex flex-1 flex-col gap-1.5">
                    <span className={`h-1.5 rounded-full transition-colors ${i <= step ? 'bg-brand-600' : 'bg-zinc-200'}`} />
                    <span className={`text-xs font-medium ${i === step ? 'text-ink' : 'text-ink-muted'}`}>{label}</span>
                </li>
            ))}
        </ol>
    )
}

function page() {
    const [resetEmail, setResetEmail] = useState('')
    const [busy, setBusy] = useState(false)
    const [emailVerification, setEmailVerification] = useState(false)
    const [resetter, setResetter] = useState(false)
    const [newPassword, setNewPassword] = useState('')
    const [confirmPassword, setConfirmPassword] = useState('')
    const [showPassword, setShowPassword] = useState(false)
    const [otpResendTimer, setOptResendTimer] = useState(30)
    const [otp, setOtp] = useState([])
    const [error, setError] = useState('')
    const [notice, setNotice] = useState('')
    const router = useRouter()

    const step = resetter ? 2 : emailVerification ? 1 : 0

    useEffect(() => {
        if (otpResendTimer === 0) return;
        const timer = setInterval(() => setOptResendTimer((t) => t - 1), 1000);
        return () => clearInterval(timer);
    }, [otpResendTimer]);

    // Auto-hide messages
    useEffect(() => {
        if (!error) return
        const t = setTimeout(() => setError(''), 6000)
        return () => clearTimeout(t)
    }, [error])

    const formatTime = (time) => {
        const minutes = Math.floor(time / 60);
        const seconds = time % 60;
        return `${minutes}:${seconds < 10 ? "0" : ""}${seconds}`;
    };

    const requestOtp = async () => {
        const sendOTP = await fetch('/api/otp', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ email: resetEmail })
        })
        const res = await sendOTP.json().catch(() => ({}))
        if (!sendOTP.ok) throw new Error(res.message || "We couldn't send the code. Please try again.")
    }

    const VericationEvent = async (e) => {
        e.preventDefault()
        setError('')
        if (!resetEmail) {
            setError("Please enter your email.")
            return
        }
        setBusy(true)
        try {
            await requestOtp()
            setOtp([])
            setOptResendTimer(30)
            setEmailVerification(true)
        } catch (err) {
            setError(err.message)
        } finally {
            setBusy(false)
        }
    }

    const resendOTP = async () => {
        setError('')
        setNotice('')
        try {
            await requestOtp()
            setOptResendTimer(30)
            setNotice('A new code is on its way.')
        } catch (err) {
            setError(err.message)
        }
    }

    // The code is checked on the server; the browser never sees the real one
    const otpVerfication = async (e) => {
        e.preventDefault()
        setError('')
        if (otp.join('').length < OTP_LENGTH) {
            setError('Enter all 4 digits of the code.')
            return
        }
        setBusy(true)
        try {
            const res = await fetch('/api/forgotpassword', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: resetEmail, code: otp.join('') })
            })
            const data = await res.json().catch(() => ({}))
            if (!res.ok) {
                setError(data.message || "That code isn't right.")
                return
            }
            setNotice('')
            setResetter(true)
        } finally {
            setBusy(false)
        }
    }

    const resetPassword = async (e) => {
        e.preventDefault()
        setError('')
        if (newPassword.length < 6) {
            setError('Use at least 6 characters for your new password.')
            return
        }
        if (newPassword !== confirmPassword) {
            setError("The two passwords don't match.")
            return
        }
        setBusy(true)
        try {
            const resetreq = await fetch('/api/forgotpassword', {
                method: "POST",
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ password: newPassword, email: resetEmail, code: otp.join('') })
            })
            if (resetreq.ok) {
                router.replace('/signin')
                return
            }
            const data = await resetreq.json().catch(() => ({}))
            setError(data.message || "We couldn't reset your password. Please try again.")
        } catch (err) {
            setError("We couldn't reset your password. Please try again.")
        } finally {
            setBusy(false)
        }
    }

    const titles = [
        { title: 'Forgot your password?', subtitle: "Enter the email you sign in with and we'll send you a 4-digit code." },
        { title: 'Check your email', subtitle: <>If there's an account for <strong className="font-semibold text-ink">{resetEmail}</strong>, we've emailed it a 4-digit code. It expires in 10 minutes.</> },
        { title: 'Choose a new password', subtitle: 'Pick something you haven’t used here before.' },
    ][step]

    return (
        <AuthShell
            panelTitle="Locked out? It happens."
            panelText="Reset your password in three quick steps. You'll be back to your library in a minute."
            panelItems={[
                { icon: <HiOutlineEnvelope />, title: 'Enter your email', text: 'The one you use to sign in.' },
                { icon: <HiOutlineKey />, title: 'Type in the code', text: 'We email you a 4-digit code.' },
                { icon: <HiOutlineLockClosed />, title: 'Set a new password', text: "Then sign in as usual." },
            ]}
            title={titles.title}
            subtitle={titles.subtitle}
            below={<Link href="/signin" className="inline-flex items-center gap-1.5 font-semibold text-brand-600 hover:text-brand-700"><HiArrowLeft /> Back to sign in</Link>}
        >
            <Steps step={step} />

            <div className="flex flex-col gap-4">
                <FormAlert type="error">{error}</FormAlert>
                <FormAlert type="success">{notice}</FormAlert>

                {step === 0 && (
                    <form onSubmit={VericationEvent} className="flex flex-col gap-5">
                        <Field label="Email" htmlFor="reset-email">
                            <input id="reset-email" value={resetEmail} onChange={(e) => setResetEmail(e.target.value)} type="email" autoComplete="email" autoFocus className="input" placeholder="you@school.edu" />
                        </Field>
                        <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">
                            {busy ? <><BiLoaderCircle className="animate-spin" /> Sending code…</> : 'Send code'}
                        </button>
                    </form>
                )}

                {step === 1 && (
                    <form onSubmit={otpVerfication} className="flex flex-col gap-5">
                        <OtpInput value={otp} onChange={setOtp} />
                        <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">{busy ? <><BiLoaderCircle className="animate-spin" /> Checking…</> : 'Verify code'}</button>
                        <div className="flex items-center justify-between text-sm">
                            <button type="button" onClick={() => { setEmailVerification(false); setError(''); setNotice('') }} className="font-medium text-ink-muted hover:text-ink">
                                Use a different email
                            </button>
                            {otpResendTimer ? (
                                <span className="tabular-nums text-ink-muted">Resend in {formatTime(otpResendTimer)}</span>
                            ) : (
                                <button type="button" onClick={resendOTP} className="font-semibold text-brand-600 hover:text-brand-700">Resend code</button>
                            )}
                        </div>
                    </form>
                )}

                {step === 2 && (
                    <form onSubmit={resetPassword} className="flex flex-col gap-5">
                        <Field label="New password" htmlFor="new-password" hint="At least 6 characters.">
                            <div className="relative">
                                <input id="new-password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} type={showPassword ? 'text' : 'password'} autoComplete="new-password" autoFocus className="input pr-11" placeholder="••••••••" />
                                <button type="button" onClick={() => setShowPassword(!showPassword)} aria-label={showPassword ? 'Hide password' : 'Show password'} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-lg text-ink-muted hover:bg-zinc-100 hover:text-ink">
                                    {showPassword ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                                </button>
                            </div>
                        </Field>
                        <Field label="Confirm new password" htmlFor="confirm-password">
                            <input id="confirm-password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} type={showPassword ? 'text' : 'password'} autoComplete="new-password" className="input" placeholder="••••••••" />
                        </Field>
                        <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">
                            {busy ? <><BiLoaderCircle className="animate-spin" /> Saving…</> : 'Reset password'}
                        </button>
                    </form>
                )}
            </div>
        </AuthShell>
    )
}

export default page
