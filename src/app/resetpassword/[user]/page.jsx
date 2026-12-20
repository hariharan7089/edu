'use client'
import React, { useState } from 'react'
import Link from 'next/link';
import { signOut, useSession } from 'next-auth/react';
import { useRouter } from 'next/navigation';
import { BiLoaderCircle } from 'react-icons/bi';
import { HiOutlineShieldCheck, HiOutlineLockClosed, HiOutlineArrowRightOnRectangle, HiOutlineEye, HiOutlineEyeSlash } from 'react-icons/hi2';
import AuthShell, { Field, FormAlert } from '@/app/components/AuthShell';

function page({ params }) {
    const [currentpass, setCurrentpass] = useState({ password: "", conform: "" })
    const [oldpass, setoldpass] = useState('')
    const [busy, setBusy] = useState(false)
    const [error, seterror] = useState('')
    const [show, setShow] = useState(false)
    const router = useRouter()
    const { data: session } = useSession()

    const resetPassword = async (e) => {
        e.preventDefault();
        seterror('')
        if (currentpass.password.length < 6) {
            seterror('Use at least 6 characters for your new password.')
            return
        }
        if (currentpass.password !== currentpass.conform) {
            seterror("The two new passwords don't match.")
            return
        }
        setBusy(true)
        try {
            // The current password is checked on the server, for the signed-in account
            const resreset = await fetch('/api/resetpassword', {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ currentPassword: oldpass, password: currentpass.password })
            })
            if (!resreset.ok) {
                const data = await resreset.json().catch(() => ({}))
                seterror(data.message || "We couldn't change your password. Please try again.")
                return
            }
            await signOut({ redirect: false })
            router.replace('/signin')
        } catch (err) {
            seterror("We couldn't change your password. Please try again.")
        } finally {
            setBusy(false)
        }
    }

    const type = show ? 'text' : 'password'

    return (
        <AuthShell
            panelTitle="Keep your account safe"
            panelText="Change your password any time. You'll be signed out everywhere and can sign in again with the new one."
            panelItems={[
                { icon: <HiOutlineLockClosed />, title: 'Use a strong password', text: 'Mix words, numbers and symbols.' },
                { icon: <HiOutlineShieldCheck />, title: "Don't share this link", text: 'It lets anyone with your current password change it.' },
                { icon: <HiOutlineArrowRightOnRectangle />, title: 'Sign in again', text: "We'll sign you out once it's changed." },
            ]}
            eyebrow="Account security"
            title="Change your password"
            subtitle="Enter your current password, then choose a new one."
            below={<>Forgot your current password? <Link href="/forgotpassword/reset" className="font-semibold text-brand-600 hover:text-brand-700">Reset it by email</Link></>}
        >
            <form onSubmit={resetPassword} className="flex flex-col gap-5" method="post">
                <FormAlert type="error">{error}</FormAlert>

                <Field label="Current password" htmlFor="current-password">
                    <div className="relative">
                        <input required id="current-password" value={oldpass} onChange={(e) => setoldpass(e.target.value)} type={type} autoComplete="current-password" autoFocus className="input pr-11" placeholder="••••••••" />
                        <button type="button" onClick={() => setShow(!show)} aria-label={show ? 'Hide passwords' : 'Show passwords'} className="absolute right-2 top-1/2 grid h-8 w-8 -translate-y-1/2 place-items-center rounded-lg text-lg text-ink-muted hover:bg-zinc-100 hover:text-ink">
                            {show ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                        </button>
                    </div>
                </Field>
                <Field label="New password" htmlFor="new-password" hint="At least 6 characters.">
                    <input required id="new-password" value={currentpass.password} onChange={(e) => setCurrentpass({ ...currentpass, password: e.target.value })} type={type} autoComplete="new-password" className="input" placeholder="••••••••" />
                </Field>
                <Field label="Confirm new password" htmlFor="confirm-password">
                    <input required id="confirm-password" value={currentpass.conform} onChange={(e) => setCurrentpass({ ...currentpass, conform: e.target.value })} type={type} autoComplete="new-password" className="input" placeholder="••••••••" />
                </Field>
                <button type="submit" disabled={busy} className="btn-primary w-full py-3 text-base">
                    {busy ? <><BiLoaderCircle className="animate-spin" /> Changing password…</> : 'Change password'}
                </button>
            </form>
        </AuthShell>
    )
}

export default page
