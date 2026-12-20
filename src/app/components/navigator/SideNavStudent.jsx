'use client'
import { AnimatePresence, motion } from 'framer-motion'
import React, { useContext, useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { UserContext } from '@/ContextUser'
import { signOut, useSession } from 'next-auth/react'
import { HiOutlineBookOpen, HiOutlineUserCircle, HiOutlineArrowRightOnRectangle, HiOutlineSpeakerWave } from 'react-icons/hi2'
import Accountinformation from '../dashboard/AccountInformation';

/** Student sidebar. `mobile` renders it as a slide-in drawer. */
function SideNavStudent({ mobile = false }) {
    const path = usePathname();
    const { nav, setnav, showAccInfo, setShowAccInfo } = useContext(UserContext)
    const { data: session } = useSession();
    const [mounted, setMounted] = useState(false)
    const [isWide, setIsWide] = useState(true)

    useEffect(() => {
        setMounted(true)
        const mq = window.matchMedia('(min-width: 768px)')
        const update = () => setIsWide(mq.matches)
        update()
        mq.addEventListener('change', update)
        return () => mq.removeEventListener('change', update)
    }, [])

    const closeIfMobile = () => { if (mobile) setnav(false) }

    const sidebar = (
        <div className="flex h-full w-[260px] flex-col border-r border-zinc-200/70 bg-white">
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                <p className="px-3 pb-1 pt-1 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Learn</p>
                <Link href='/dashboard/library' onClick={closeIfMobile} className={path == '/dashboard/library' ? 'nav-item-active' : 'nav-item'}>
                    <HiOutlineBookOpen className='text-xl' /> My library
                </Link>

                <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Settings</p>
                <button onClick={() => { setShowAccInfo(true); closeIfMobile() }} className='nav-item'>
                    <HiOutlineUserCircle className='text-xl' /> Account information
                </button>

                {/* Friendly tip card */}
                <div className="mt-6 rounded-2xl bg-gradient-to-br from-brand-50 to-fuchsia-50 p-4 ring-1 ring-inset ring-brand-100">
                    <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-lg text-brand-600 shadow-sm"><HiOutlineSpeakerWave /></span>
                    <p className="mt-3 text-sm font-semibold text-ink">Listen to your notes</p>
                    <p className="mt-1 text-xs leading-relaxed text-ink-muted">Open any PDF and use the voice button to have it read aloud.</p>
                </div>
            </div>

            <div className="border-t border-zinc-200/70 p-3">
                <div className="flex items-center gap-3 rounded-xl p-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold uppercase text-white">
                        {(session?.user?.name || session?.user?.email || '?').charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{session?.user?.name || 'Student'}</p>
                        <p className="truncate text-xs text-ink-muted">{session?.user?.grade ? `Grade ${session.user.grade}` : 'Student'}</p>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: `${window.location.origin}/signin` })}
                        aria-label="Log out" title="Log out"
                        className="grid h-9 w-9 place-items-center rounded-lg text-xl text-ink-muted transition hover:bg-red-50 hover:text-red-600"
                    >
                        <HiOutlineArrowRightOnRectangle />
                    </button>
                </div>
            </div>
        </div>
    )

    const modals = (
        <div className="relative z-[60]">
            <AnimatePresence mode='wait'>
                {showAccInfo && <Accountinformation />}
            </AnimatePresence>
        </div>
    )

    return (
        <>
            {mounted && isWide === !mobile && createPortal(modals, document.body)}
            {mobile ? (
                <AnimatePresence>
                    {nav === true && (
                        <>
                            <motion.div key="scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setnav(false)}
                                className="fixed inset-0 top-16 z-[7] bg-zinc-900/30 backdrop-blur-sm" />
                            <motion.aside key="drawer" initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
                                transition={{ type: 'tween', duration: .25, ease: 'easeOut' }}
                                className="fixed bottom-0 left-0 top-16 z-[8] shadow-2xl">
                                {sidebar}
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>
            ) : (
                <motion.aside initial={false} animate={{ width: nav === false ? 0 : 260 }} transition={{ duration: .25, ease: 'easeOut' }} className="relative z-[4] h-full overflow-hidden">
                    {sidebar}
                </motion.aside>
            )}
        </>
    )
}

export default SideNavStudent
