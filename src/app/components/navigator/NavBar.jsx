'use client'
import Image from 'next/image'
import Link from 'next/link'
import React, { useEffect, useRef, useState, useContext } from 'react'
import { grades } from './Navjson'
import { AnimatePresence, motion } from 'framer-motion'
import { UserContext, useMemberGrade } from '@/ContextUser'
import { useSession } from 'next-auth/react'
import { usePathname } from 'next/navigation'
import Logo from '../Logo'
import { HiBars3, HiOutlineMagnifyingGlass, HiOutlineXMark, HiChevronDown, HiOutlineAcademicCap, HiOutlineBuildingLibrary, HiCheck } from 'react-icons/hi2'

/** Small dropdown used for the grade and school pickers. */
function Picker({ icon, label, open, setOpen, children }) {
    const ref = useRef(null)
    useEffect(() => {
        const handler = (e) => { if (ref.current && !ref.current.contains(e.target)) setOpen(false) }
        window.addEventListener('click', handler)
        return () => window.removeEventListener('click', handler)
    }, [setOpen])
    return (
        <div ref={ref} className="relative">
            <button onClick={() => setOpen(!open)} className='toolbar-btn'>
                {icon}
                <span className='max-w-[120px] truncate'>{label}</span>
                <HiChevronDown className={`text-ink-muted transition-transform ${open ? 'rotate-180' : ''}`} />
            </button>
            <AnimatePresence>
                {open && (
                    <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: 6 }}
                        transition={{ duration: .15 }}
                        className="card absolute right-0 top-full z-20 mt-2 max-h-[320px] min-w-[180px] overflow-y-auto p-1.5"
                    >
                        {children}
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    )
}

function PickerItem({ active, onClick, children }) {
    return (
        <button onClick={onClick} className={`flex w-full items-center justify-between gap-3 rounded-lg px-3 py-2 text-left text-sm capitalize transition ${active ? 'bg-brand-50 font-semibold text-brand-700' : 'text-ink-soft hover:bg-zinc-100 hover:text-ink'}`}>
            {children}
            {active && <HiCheck />}
        </button>
    )
}

function NavBar() {
    const { data: session } = useSession();
    const [showgrade, setShowGrade] = useState(false)
    const [popsearch, setPopSearch] = useState(false)
    const [schoolFilterToggle, setSchoolFilterToggle] = useState(false);
    const [schoolfilterdata, setSchoolFilterData] = useState([])
    const {
        nav,
        setnav,
        navmob,
        setnavmob,
        setNavSearch,
        navGrade,
        setNavGrade,
        setMemberGrade,
        schoolfiltertoggle,
        schoolFilter,
        setSchoolFilter
    } = useContext(UserContext)
    const path = usePathname();
    const isSuperadmin = session?.user?.role === "superadmin"

    useEffect(() => {
        const onResize = () => { if (window.innerWidth < 768) setnav(false) }
        window.addEventListener('resize', onResize)
        return () => window.removeEventListener('resize', onResize)
    }, [setnav])

    useEffect(() => {
        fetch('/api/schoolList', {
            method: "PUT",
            headers: { "Content-Type": 'application/json' },
            cache: 'no-store', next: { revalidate: 0 }
        }).then((data) => data.json()).then((values) => { setSchoolFilterData(Array.isArray(values) ? values : []) }).catch(() => { })
    }, [schoolfiltertoggle])

    // On the Members page the picker drives the member list (school admins can also see all grades);
    // elsewhere it drives the library grade.
    const memberGrade = useMemberGrade(session)
    const onMembers = path == "/dashboard"
    const currentGrade = onMembers ? memberGrade : navGrade
    const pickGrade = (value) => { onMembers ? setMemberGrade(String(value)) : setNavGrade(value); setShowGrade(false) }
    const gradeOptions = [
        ...(onMembers && session?.user?.role === 'admin' ? [{ value: 'all', label: 'All grades' }] : []),
        ...grades,
    ]
    const gradePicker = (
        <Picker
            icon={<HiOutlineAcademicCap className='text-lg text-brand-600' />}
            label={currentGrade === 'all' ? 'All grades' : `Grade ${currentGrade}`}
            open={showgrade}
            setOpen={setShowGrade}
        >
            {gradeOptions.map((item) => (
                <PickerItem key={item.value} active={String(currentGrade) === String(item.value)} onClick={() => pickGrade(item.value)}>
                    {item.label}
                </PickerItem>
            ))}
        </Picker>
    )

    return (
        <header className='sticky top-0 z-[9] flex h-16 w-full items-center justify-between gap-4 border-b border-zinc-200/70 bg-white/80 px-4 backdrop-blur-xl'>
            <div className="flex items-center gap-3">
                <button
                    aria-label="Toggle sidebar"
                    onClick={() => { setnav(v => v === null ? window.innerWidth < 768 : !v); setnavmob(!navmob) }}
                    className='grid h-10 w-10 place-items-center rounded-xl text-2xl text-ink-soft transition hover:bg-zinc-100 hover:text-ink'
                >
                    <HiBars3 />
                </button>
                <Link href="/" className="flex items-center gap-2">
                    <Logo size={32} textClassName="hidden md:inline" />
                </Link>
            </div>

            {path == "/dashboard" && (
                <div className="hidden max-w-md flex-1 md:block">
                    <label className="relative block">
                        <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-lg text-ink-muted" />
                        <input
                            onChange={(e) => { setNavSearch(e.target.value) }}
                            type="search"
                            placeholder='Search members…'
                            className='w-full rounded-xl border border-zinc-200 bg-zinc-50 py-2.5 pl-10 pr-4 text-sm outline-none transition placeholder:text-zinc-400 focus:border-brand-300 focus:bg-white focus:ring-4 focus:ring-brand-100'
                        />
                    </label>
                </div>
            )}

            <div className="flex items-center gap-2">
                {path == "/dashboard" && (
                    <button aria-label="Search" className='grid h-10 w-10 place-items-center rounded-xl text-xl text-ink-soft hover:bg-zinc-100 md:hidden' onClick={() => setPopSearch(true)}>
                        <HiOutlineMagnifyingGlass />
                    </button>
                )}

                {!isSuperadmin && gradePicker}

                {(path == "/dashboard/library" && isSuperadmin) && (
                    <>
                        <Picker
                            icon={<HiOutlineBuildingLibrary className='text-lg text-brand-600' />}
                            label={schoolFilter || 'All schools'}
                            open={schoolFilterToggle}
                            setOpen={setSchoolFilterToggle}
                        >
                            {schoolfilterdata.length === 0 && <p className="px-3 py-2 text-sm text-ink-muted">No schools yet</p>}
                            {schoolfilterdata.map((item, i) => (
                                <PickerItem key={i} active={schoolFilter === item.schoolname} onClick={() => { setSchoolFilter(item.schoolname); setSchoolFilterToggle(false) }}>
                                    {item.schoolname}
                                </PickerItem>
                            ))}
                        </Picker>
                        {gradePicker}
                    </>
                )}
            </div>

            <AnimatePresence>
                {(popsearch && path == "/dashboard") && (
                    <motion.div
                        initial={{ opacity: 0, y: -8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}
                        className="absolute inset-x-0 top-0 z-[12] flex h-16 items-center gap-3 border-b border-zinc-200 bg-white px-4 md:hidden"
                    >
                        <HiOutlineMagnifyingGlass className="text-lg text-ink-muted" />
                        <input autoFocus onChange={(e) => { setNavSearch(e.target.value) }} type="search" placeholder='Search members…' className='flex-1 bg-transparent text-sm outline-none' />
                        <button aria-label="Close search" onClick={() => setPopSearch(false)} className="grid h-9 w-9 place-items-center rounded-lg text-xl hover:bg-zinc-100">
                            <HiOutlineXMark />
                        </button>
                    </motion.div>
                )}
            </AnimatePresence>
        </header>
    )
}

export default NavBar
