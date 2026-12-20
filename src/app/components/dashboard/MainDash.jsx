'use client'
import React, { useContext, useEffect, useRef, useState } from 'react'
import { UserContext, useMemberGrade } from '@/ContextUser';
import { useSession } from 'next-auth/react';
import { HiOutlineFunnel, HiOutlineArrowDownTray, HiOutlineArrowPath, HiOutlineXMark, HiChevronDown, HiCheck } from 'react-icons/hi2';

function MainDash() {
    const [filter, setFilter] = useState(false)
    const { data: session } = useSession()
    const filterRef = useRef(null);
    const { fetchrole, setFetchrole, setCount, count, setExporter } = useContext(UserContext);
    const grade = useMemberGrade(session)
    const isAdmin = session?.user?.role == 'admin'

    useEffect(() => {
        const handler = (e) => {
            if (filterRef.current && !filterRef.current.contains(e.target)) setFilter(false)
        }
        window.addEventListener('click', handler)
        return () => window.removeEventListener('click', handler)
    }, [])

    return (
        <div className='mb-5 flex w-full flex-wrap items-end justify-between gap-4'>
            <div>
                <h1 className='text-2xl font-bold tracking-tight text-ink'>Members</h1>
                <p className='mt-1 text-sm text-ink-muted'>
                    {session?.user?.school ? <span className="capitalize">{session.user.school}</span> : 'Your school'} · {grade === 'all' ? 'All grades' : `Grade ${grade}`}
                </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
                {isAdmin && (
                    <div ref={filterRef} className="relative">
                        {fetchrole ? (
                            <button onClick={() => setFetchrole('')} className='toolbar-btn border-brand-200 bg-brand-50 capitalize text-brand-700'>
                                <HiOutlineFunnel /> {`${fetchrole}s`} <HiOutlineXMark />
                            </button>
                        ) : (
                            <button onClick={() => setFilter(!filter)} className='toolbar-btn'>
                                <HiOutlineFunnel /> All roles <HiChevronDown className={`transition-transform ${filter ? 'rotate-180' : ''}`} />
                            </button>
                        )}
                        {filter && (
                            <div className="card absolute left-0 top-full z-20 mt-2 flex min-w-[180px] flex-col p-1.5">
                                {['student', 'teacher'].map((r) => (
                                    <button key={r} onClick={() => { setFetchrole(r); setFilter(false) }} className='flex items-center justify-between rounded-lg px-3 py-2 text-left text-sm capitalize text-ink-soft hover:bg-zinc-100 hover:text-ink'>
                                        {r}s {fetchrole === r && <HiCheck />}
                                    </button>
                                ))}
                            </div>
                        )}
                    </div>
                )}
                <button onClick={() => setExporter("export")} className="toolbar-btn">
                    <HiOutlineArrowDownTray /> Export CSV
                </button>
                <button aria-label="Refresh" title="Refresh" onClick={() => setCount(count + 1)} className="toolbar-btn px-2.5">
                    <HiOutlineArrowPath className='text-lg' />
                </button>
            </div>
        </div>
    )
}

export default MainDash
