'use client'
import Link from 'next/link'
import React, { useContext, useEffect } from 'react'
import { UserContext } from '@/ContextUser'
import { useSession } from 'next-auth/react'
import { HiBars3, HiOutlineAcademicCap } from 'react-icons/hi2'
import Logo from '../Logo'

function NavBarStudent() {
    const { data: session } = useSession();
    const { nav, setnav } = useContext(UserContext)

    useEffect(() => {
        const onResize = () => { if (window.innerWidth < 768) setnav(false) }
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [setnav])

    const firstName = (session?.user?.name || '').split(' ')[0]

    return (
        <header className='sticky top-0 z-[9] flex h-16 w-full items-center justify-between gap-4 border-b border-zinc-200/70 bg-white/80 px-4 backdrop-blur-xl'>
            <div className="flex items-center gap-3">
                <button aria-label="Toggle sidebar" onClick={() => setnav(v => v === null ? window.innerWidth < 768 : !v)} className='grid h-10 w-10 place-items-center rounded-xl text-2xl text-ink-soft transition hover:bg-zinc-100 hover:text-ink'>
                    <HiBars3 />
                </button>
                <Link href="/" className="flex items-center">
                    <Logo size={32} textClassName="hidden sm:inline" />
                </Link>
            </div>
            <div className="flex items-center gap-3">
                {firstName && <p className="hidden text-sm text-ink-muted sm:block">Hi, <span className="font-semibold text-ink">{firstName}</span> 👋</p>}
                {session?.user?.grade && (
                    <span className="chip"><HiOutlineAcademicCap className="text-sm" /> Grade {session.user.grade}</span>
                )}
            </div>
        </header>
    )
}

export default NavBarStudent
