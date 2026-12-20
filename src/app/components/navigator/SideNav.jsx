'use client'
import { AnimatePresence, motion } from 'framer-motion'
import React, { useContext, useEffect, useRef, useState, useCallback } from 'react'
import { createPortal } from 'react-dom'
import { adminnavlinks, superadminnavlinks } from './Navjson'
import { usePathname } from 'next/navigation'
import Link from 'next/link'
import { UserContext } from '@/ContextUser'
import ManualAdder from '../adduser/ManualAdder'
import OrganiserManualAdder from '../adduser/OrganiserManualAdder'
import { signOut, useSession } from 'next-auth/react'
import { HiOutlinePlus, HiOutlineUserPlus, HiOutlineInboxArrowDown, HiOutlineBuildingOffice2, HiOutlineUserCircle, HiOutlineArrowRightOnRectangle, HiChevronDown } from 'react-icons/hi2'
import Accountinformation from '../dashboard/AccountInformation'
import SchoolInformation from '../dashboard/Schoolinformation'
import MemberRequestPage from '../dashboard/MemberRequestCom'
import OraganizerRequestPage from '../dashboard/OrganizerRequestCom'

/**
 * Dashboard sidebar for admin / teacher / superadmin.
 * `mobile` renders it as an overlay drawer that closes after navigation.
 */
function SideNav({ mobile = false }) {
    const [addmember, setAddmember] = useState(false)
    const menuref = useRef();
    const menulistref = useRef();
    const path = usePathname();
    const { nav, setnav, addmanually, setAddmanually, setCount, toggleRequest, setToggleRequest, showAccInfo, setShowAccInfo, showsklinfo, setShowSklInfo } = useContext(UserContext)
    // Close the add form and reload the member list so a new account shows up
    const closeAdder = useCallback(() => { setAddmanually(false); setCount((c) => c + 1) }, [setAddmanually, setCount])
    const { data: session, status } = useSession();
    const role = session?.user?.role
    const isSuperadmin = role === 'superadmin'
    const isSchoolStaff = role === 'admin' || role === 'teacher'
    const links = isSchoolStaff ? adminnavlinks : superadminnavlinks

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

    useEffect(() => {
        const handler = (e) => {
            if (menulistref.current && menuref.current && !menulistref.current.contains(e.target) && !menuref.current.contains(e.target)) {
                setAddmember(false)
            }
        }
        window.addEventListener('click', handler)
        return () => window.removeEventListener('click', handler)
    }, [])

    const closeIfMobile = () => { if (mobile) setnav(false) }

    const sidebar = (
        <div className="flex h-full w-[260px] flex-col border-r border-zinc-200/70 bg-white">
            <div className="flex flex-1 flex-col gap-1 overflow-y-auto px-3 py-4">
                {/* Primary action */}
                <div className="relative mb-3">
                    <button ref={menuref} onClick={() => setAddmember(!addmember)} className='btn-primary w-full justify-between py-3'>
                        <span className="flex items-center gap-2">
                            <HiOutlinePlus className='text-lg' />
                            {status === 'loading' ? "Loading…" : isSuperadmin ? "Add organizers" : "Add members"}
                        </span>
                        <HiChevronDown className={`transition-transform ${addmember ? 'rotate-180' : ''}`} />
                    </button>
                    <AnimatePresence>
                        {addmember && (
                            <motion.div
                                ref={menulistref}
                                initial={{ opacity: 0, y: -6 }}
                                animate={{ opacity: 1, y: 0 }}
                                exit={{ opacity: 0, y: -6 }}
                                transition={{ duration: .15 }}
                                className="card mt-2 flex flex-col gap-1 p-1.5"
                            >
                                <button onClick={() => { setAddmanually(true); closeIfMobile() }} className="nav-item">
                                    <HiOutlineUserPlus className="text-lg" /> Add manually
                                </button>
                                <button onClick={() => { setToggleRequest(true); closeIfMobile() }} className="nav-item">
                                    <HiOutlineInboxArrowDown className="text-lg" /> Requests
                                </button>
                            </motion.div>
                        )}
                    </AnimatePresence>
                </div>

                <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Workspace</p>
                {links.map((items) => (
                    <Link
                        href={items.path}
                        key={items.label}
                        onClick={closeIfMobile}
                        className={path == items.path ? 'nav-item-active' : 'nav-item'}
                    >
                        {items.icon}
                        {items.label}
                    </Link>
                ))}

                <p className="px-3 pb-1 pt-5 text-[11px] font-semibold uppercase tracking-wider text-ink-muted">Settings</p>
                {isSchoolStaff && (
                    <button onClick={() => { setShowSklInfo(true); closeIfMobile() }} className='nav-item'>
                        <HiOutlineBuildingOffice2 className='text-xl' /> School information
                    </button>
                )}
                <button onClick={() => { setShowAccInfo(true); closeIfMobile() }} className='nav-item'>
                    <HiOutlineUserCircle className='text-xl' /> Account information
                </button>
            </div>

            {/* User card */}
            <div className="border-t border-zinc-200/70 p-3">
                <div className="flex items-center gap-3 rounded-xl p-2">
                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-gradient-to-br from-brand-500 to-fuchsia-500 text-sm font-bold uppercase text-white">
                        {(session?.user?.name || session?.user?.email || '?').charAt(0)}
                    </span>
                    <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-semibold text-ink">{session?.user?.name || 'Account'}</p>
                        <p className="truncate text-xs capitalize text-ink-muted">{role || '—'}</p>
                    </div>
                    <button
                        onClick={() => signOut({ callbackUrl: `${window.location.origin}/signin` })}
                        aria-label="Log out"
                        title="Log out"
                        className="grid h-9 w-9 place-items-center rounded-lg text-xl text-ink-muted transition hover:bg-red-50 hover:text-red-600"
                    >
                        <HiOutlineArrowRightOnRectangle />
                    </button>
                </div>
            </div>
        </div>
    )

    // Modals opened from the sidebar. Rendered in a portal on <body> so they sit above
    // the sidebar and page content. Only the desktop instance renders them on wide
    // screens and only the mobile instance on narrow ones, so they never appear twice.
    const modals = (
        <div className="relative z-[60]">
            <AnimatePresence mode='wait'>
                {addmanually && (isSuperadmin ? <OrganiserManualAdder close={closeAdder} /> : <ManualAdder close={closeAdder} />)}
            </AnimatePresence>
            <AnimatePresence mode='wait'>
                {toggleRequest && (isSuperadmin ? <OraganizerRequestPage /> : <MemberRequestPage />)}
            </AnimatePresence>
            {showsklinfo && <SchoolInformation />}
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
                            <motion.div
                                key="scrim"
                                initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
                                onClick={() => setnav(false)}
                                className="fixed inset-0 top-16 z-[7] bg-zinc-900/30 backdrop-blur-sm"
                            />
                            <motion.aside
                                key="drawer"
                                initial={{ x: -280 }} animate={{ x: 0 }} exit={{ x: -280 }}
                                transition={{ type: 'tween', duration: .25, ease: 'easeOut' }}
                                className="fixed bottom-0 left-0 top-16 z-[8] shadow-2xl"
                            >
                                {sidebar}
                            </motion.aside>
                        </>
                    )}
                </AnimatePresence>
            ) : (
                <motion.aside
                    initial={false}
                    animate={{ width: nav === false ? 0 : 260 }}
                    transition={{ duration: .25, ease: 'easeOut' }}
                    className="relative z-[4] h-full overflow-hidden"
                >
                    {sidebar}
                </motion.aside>
            )}
        </>
    )
}

export default SideNav
