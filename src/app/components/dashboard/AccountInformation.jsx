'use client'
import React, { useContext, useEffect, useState } from 'react'
import { useSession } from 'next-auth/react';
import useSWR from 'swr';
import { UserContext } from '@/ContextUser';
import { motion } from 'framer-motion';
import { HiOutlineXMark, HiOutlineEnvelope, HiOutlineUser, HiOutlineShieldCheck, HiOutlineBuildingOffice2, HiOutlineAcademicCap, HiOutlineKey, HiCheckCircle } from 'react-icons/hi2';

function Row({ icon, label, children }) {
    return (
        <div className="flex items-center gap-4 px-5 py-3.5">
            <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-zinc-50 text-lg text-ink-muted ring-1 ring-inset ring-zinc-200/70">{icon}</span>
            <div className="min-w-0 flex-1">
                <p className="text-xs font-medium text-ink-muted">{label}</p>
                <p className="truncate text-sm font-semibold text-ink">{children || '—'}</p>
            </div>
        </div>
    )
}

function Accountinformation() {
    const { setShowAccInfo } = useContext(UserContext)
    const [resetrequesttext, setresetrequesttext] = useState('')
    const [sending, setSending] = useState(false)
    const { data: session } = useSession()
    const role = session?.user?.role

    const mailnow = async (e) => {
        e.preventDefault();
        setSending(true)
        setresetrequesttext('')
        fetch('/api/mailer', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
        }).then((res) => {
            if (!res.ok) throw new Error('send failed')
            setresetrequesttext('We sent a password-change link to your email.')
            setTimeout(() => setresetrequesttext(''), 5000);
        }).catch(() => {
            setresetrequesttext('Could not send the email. Please try again.')
        }).finally(() => setSending(false))
    }

    const infofetch = async () => {
        const res = await fetch('/api/userinfo', {
            method: 'POST',
            headers: { 'Content-type': 'application/json' },
            body: JSON.stringify({ email: session?.user?.email })
        })
        const { user } = await res.json();
        return user
    }
    const { data: userdata } = useSWR('user info', infofetch);

    useEffect(() => {
        const onKey = (e) => { if (e.key === 'Escape') setShowAccInfo(false) }
        window.addEventListener('keydown', onKey)
        return () => window.removeEventListener('keydown', onKey)
    }, [setShowAccInfo])

    return (
        <motion.div
            initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .2 }}
            onClick={() => setShowAccInfo(false)}
            className='fixed inset-0 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm'
        >
            <motion.div
                role="dialog" aria-modal="true" aria-labelledby="acc-title"
                initial={{ scale: .96, opacity: 0, y: 8 }} animate={{ scale: 1, opacity: 1, y: 0 }} exit={{ scale: .96, opacity: 0, y: 8 }}
                transition={{ type: 'spring', duration: .35 }}
                onClick={(e) => e.stopPropagation()}
                className='w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-2xl'
            >
                {/* Header with avatar */}
                <div className="relative bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-600 px-5 pb-6 pt-5 text-white">
                    <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_85%_10%,rgba(255,255,255,.2),transparent_45%)]" />
                    <button aria-label="Close" onClick={() => setShowAccInfo(false)} className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-lg text-xl text-white/80 transition hover:bg-white/15 hover:text-white">
                        <HiOutlineXMark />
                    </button>
                    <p id="acc-title" className="relative text-xs font-semibold uppercase tracking-wider text-brand-100">Account information</p>
                    <div className="relative mt-4 flex items-center gap-4">
                        <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/15 text-2xl font-bold uppercase ring-1 ring-white/30 backdrop-blur">
                            {(session?.user?.name || '?').charAt(0)}
                        </span>
                        <div className="min-w-0">
                            <p className="truncate text-lg font-bold">{session?.user?.name}</p>
                            <span className="mt-1 inline-flex rounded-full bg-white/15 px-2.5 py-0.5 text-xs font-semibold capitalize ring-1 ring-white/25">{role}</span>
                        </div>
                    </div>
                </div>

                {/* Details */}
                <div className="divide-y divide-zinc-100">
                    <Row icon={<HiOutlineUser />} label="Full name">{session?.user?.name}</Row>
                    <Row icon={<HiOutlineEnvelope />} label="Email">{session?.user?.email}</Row>
                    <Row icon={<HiOutlineShieldCheck />} label="Account type"><span className="capitalize">{role}</span></Row>
                    {role === 'teacher' && (
                        <Row icon={<HiOutlineAcademicCap />} label="Grade">{userdata?.standard ? `Grade ${userdata.standard}` : ''}</Row>
                    )}
                    {role !== 'superadmin' && (
                        <Row icon={<HiOutlineBuildingOffice2 />} label="School">{session?.user?.school}</Row>
                    )}
                </div>

                {/* Footer */}
                <div className="flex flex-col gap-3 border-t border-zinc-100 bg-zinc-50/70 p-4">
                    {resetrequesttext && (
                        <p className="flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-700 ring-1 ring-inset ring-emerald-100">
                            <HiCheckCircle className="shrink-0" /> {resetrequesttext}
                        </p>
                    )}
                    <div className="flex items-center justify-between gap-3">
                        <button onClick={mailnow} disabled={sending} className='btn-secondary'>
                            <HiOutlineKey /> {sending ? 'Sending…' : 'Change password'}
                        </button>
                        <button onClick={() => setShowAccInfo(false)} className='btn-primary'>
                            Done
                        </button>
                    </div>
                </div>
            </motion.div>
        </motion.div>
    )
}

export default Accountinformation
