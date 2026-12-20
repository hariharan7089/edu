'use client'
import { TableSkeleton } from '../Skeletons'
import React, { useContext, useEffect, useMemo, useState } from 'react'
import { UserContext, useMemberGrade } from '@/ContextUser'
import DataTable, { createTheme } from 'react-data-table-component';
import { json2csv } from 'json-2-csv';
import { useSession } from 'next-auth/react';
import { motion } from 'framer-motion';
import { AiOutlineClose } from 'react-icons/ai';
import { FaRegEdit } from 'react-icons/fa';
import { grades } from '../navigator/Navjson';
import { FaSlideshare } from 'react-icons/fa6';

const datalist = async ({ standard, school, role }) => {
    try {
        const res = await fetch('/api/memberlist', {
            method: "PUT",
            headers: {
                "Content-Type": 'application/json'
            },
            body: JSON.stringify({ standard, school, role }),
            cache: 'no-store', next: { revalidate: 0 }
        })
        const data = await res.json();
        return data
    } catch (error) {
    }
}

function UserProvider() {
    const { navSearch, fetchrole, count, setCount, setExporter, exporter } = useContext(UserContext)
    const [pulse, setPulse] = useState(false)
    const { data: session } = useSession()
    const grade = useMemberGrade(session)
    const [memberdata, setMemberdata] = useState([])
    useEffect(() => {
        if (!session?.user) return
        let cancelled = false
        setPulse(true)
        datalist({ standard: grade, school: session.user.school, role: session.user.role }).then((data) => {
            if (cancelled) return
            setMemberdata(Array.isArray(data) ? data : [])
            setPulse(false)
        })
        return () => { cancelled = true }
    }, [count, grade, session?.user?.school, session?.user?.role])
    createTheme('edulearntable', {
        text: {
            primary: '#18181b',
            secondary: '#71717a',
        },
        background: {
            default: '#ffffff',
            hover: '#f7f3fb'
        },
        context: {
            background: 'red',
            text: '#FFFFFF',
        },
        divider: {
            default: '#f4f4f5',
        },
        action: {
            button: 'red',
            hover: 'red',
            disabled: 'rgba(0,0,0,.12)',
        },
    }, 'light');
    const customStyles = {
        rows: {
            style: {
                border: 'none',
                shadow: 'none',
                background: '#ffffff',
                minHeight: '56px',
                cursor: 'pointer',
                width: '100%'
            },
        },
        headCells: {
            style: {
                paddingLeft: '16px',
                paddingRight: '16px',
                background: '#fafafa',
                fontWeight: 600,
                color: '#71717a',
                fontSize: '.75rem',
                textTransform: 'uppercase',
                letterSpacing: '.05em',
                width: '100%'
            },
        },
        cells: {
            style: {
                padding: '8px',
            },
        },
    };
    const columns = [
        {
            name: 'name',
            selector: row => row.name,
            sortable: true,
            cell: row => (
                <div className="flex items-center gap-3">
                    <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-brand-100 text-xs font-bold uppercase text-brand-700">{(row.name || '?').charAt(0)}</span>
                    <span className="font-medium text-ink">{row.name}</span>
                </div>
            ),
        },
        {
            name: 'email',
            selector: row => row.email,
        },
        {
            name: 'grade',
            selector: row => row.standard,
            cell: row => <span className="tabular-nums">{row.standard ? `Grade ${row.standard}` : '—'}</span>,
        },
        {
            name: 'role',
            selector: row => row.role,
            sortable: true,
            cell: row => (
                <span className={`rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${row.role === 'teacher' ? 'bg-amber-50 text-amber-700 ring-amber-100' : 'bg-sky-50 text-sky-700 ring-sky-100'}`}>{row.role}</span>
            ),
        },
    ];
    // Rows to show: the loaded list narrowed by the role filter and the search box
    const filterText = useMemo(() => {
        const search = (navSearch || '').toLowerCase()
        return memberdata.filter((m) =>
            (!fetchrole || m.role === fetchrole) &&
            (!search || (m.name || '').toLowerCase().includes(search))
        )
    }, [memberdata, fetchrole, navSearch])
    useEffect(() => {
        if (exporter == "export") {
            const exported = json2csv(filterText)
            let csvContent = "data:text/csv;charset=utf-8," + exported
            var encodedUri = encodeURI(csvContent);
            const handleDownload = () => {
                const link = document.createElement('a');
                link.download = 'member-list-export';
                link.href = encodedUri;
                link.click();
            };
            handleDownload()
            setExporter("false")
        }
    }, [exporter])
    const hoverstyle = {
        rows: {
            style: {
                background: 'red'
            }
        },
    }
    const [detailpop, setDetailpop] = useState(false)
    const [dataeditable, setdataeditable] = useState(false)
    const [selecteddetailpop, setSelectedDetailpop] = useState({})
    const [removeConformer, setRemoveConformer] = useState(false)
    const RowSelected = async (e) => {
        try {
            await setSelectedDetailpop({ id: e._id, name: e.name, email: e.email, school: e.school, role: e.role, standard: e?.standard });
            await setDetailpop(true)
        } catch (error) {

        }
    }
    const userremoveConformer = (e) => {
        e.preventDefault();
        setRemoveConformer(true);
        setDetailpop(false)
    }
    const [removeanime, setRemoveanime] = useState(false)
    const removerbyadmin = async () => {
        await setRemoveanime(true)
        await fetch('/api/superadmin/remover', {
            method: 'DELETE',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ role: selecteddetailpop.role, school: selecteddetailpop.school, id: selecteddetailpop.id })
        }).then((data) => {
            if (data.ok) {
                setRemoveConformer(false)
                setRemoveanime(false)
                setCount(count + 1)
            }
        })
    }
    const updaterbyadmin = async (e) => {
        e.preventDefault();
        const formdata = new FormData(e.target)
        await formdata.append('id', selecteddetailpop.id)
        await formdata.append('grade', selecteddetailpop.standard)
        const res = await fetch('/api/adminupdater', {
            method: 'PUT',
            body: formdata
        })
        if (res.ok) {
            setdataeditable(false)
            setCount(count + 1)
            setDetailpop(false)
        }
    }
    return (
        <div className='w-full'>
            {
                detailpop && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: 'tween', duration: .5 }} className="fixed inset-0 z-[60] grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm">
                        <motion.div initial={{ y: 20 }} animate={{ y: 0 }} exit={{ opacity: 20 }} transition={{ type: 'tween', duration: .3, delay: .2 }} className="flex w-full max-w-md flex-col rounded-2xl bg-white p-6 shadow-2xl">
                            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 text-lg text-ink-muted">
                                <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-zinc-100 hover:text-ink" onClick={() => { setDetailpop(false); setdataeditable(false) }}><AiOutlineClose /></button>
                                <h1 className='text-center text-base font-bold capitalize text-ink'>Account detail ({selecteddetailpop.role})</h1>
                                <button className="grid h-9 w-9 place-items-center rounded-lg hover:bg-zinc-100 hover:text-ink" onClick={() => setdataeditable(!dataeditable)}><FaRegEdit /></button>
                            </div>
                            <form onSubmit={dataeditable ? updaterbyadmin : userremoveConformer} className='flex w-full flex-col gap-4 pt-5' action="" method="post">
                                <div className="flex w-full flex-col gap-1.5">
                                    <label htmlFor="name" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Name</label>
                                    {
                                        dataeditable ?
                                            <input type="text" placeholder='name' id='name' name='name' className='input' /> :
                                            <input type="text" placeholder='name' id='name' name='name' value={selecteddetailpop.name} disabled={!dataeditable} className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' />
                                    }
                                </div>
                                <div className="flex w-full flex-col gap-1.5">
                                    <label htmlFor="email" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Email</label>
                                    {
                                        dataeditable ?
                                            <input type="email" placeholder='email' id='email' name="email" className='input' /> :
                                            <input type="eamil" placeholder='email' id='email' name="email" value={selecteddetailpop.email} disabled={!dataeditable} className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' />
                                    }
                                </div>
                                <div className="flex w-full flex-col gap-1.5">
                                    <label htmlFor="school" className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Grade</label>
                                    {
                                        dataeditable ?
                                            <select className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink' defaultValue={selecteddetailpop.standard} name="grade" id="grade">
                                                <option value="">update grade</option>
                                                {
                                                    grades.map((item, i) => {
                                                        return <option key={i} value={item.value}>{item.label}</option>
                                                    })
                                                }
                                            </select> :
                                            <p className='w-full rounded-xl bg-zinc-50 px-4 py-3 text-sm font-medium text-ink'>Grade {selecteddetailpop.standard}</p>
                                    }
                                </div>
                                {
                                    dataeditable && (
                                        <button type='submit' className='btn-primary mt-1 w-full py-3'>Update Account</button>
                                    )
                                }
                                {
                                    !dataeditable && (
                                        <button type='submit' className='mt-1 w-full rounded-xl bg-red-50 py-3 text-sm font-semibold text-red-600 ring-1 ring-inset ring-red-100 transition hover:bg-red-100'>Remove Account</button>
                                    )
                                }
                            </form>
                        </motion.div>
                    </motion.div>
                )
            }
            {
                removeConformer && (
                    <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ type: 'tween', duration: .5 }} className="fixed inset-0 z-[60] grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm">
                        <motion.div initial={{ y: 20 }} animate={{ y: 0 }} exit={{ opacity: 20 }} transition={{ type: 'tween', duration: .3, delay: .2 }} className="flex w-full max-w-md flex-col rounded-2xl bg-white p-6 shadow-2xl">
                            <div className="flex items-center justify-between gap-3 border-b border-zinc-100 pb-4 text-lg text-ink-muted">
                                <h1 className='text-center text-base font-bold capitalize text-ink'>Confirm removal ({selecteddetailpop.role})</h1>
                                <button className='btn-ghost' onClick={() => { setRemoveConformer(false); setDetailpop(true) }}>Cancel</button>
                            </div>
                            {
                                (selecteddetailpop.role == "teacher") && (
                                    <p className='my-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-100'>Warning removing account <strong>{selecteddetailpop.email}</strong> will terminate <strong>user</strong> belong to {selecteddetailpop.school} school. click conform to remove</p>
                                )
                            }
                            {
                                (selecteddetailpop.role == "student") && (
                                    <p className='my-4 rounded-xl bg-red-50 p-3 text-sm text-red-700 ring-1 ring-inset ring-red-100'>Warning removing account <strong>{selecteddetailpop.email}</strong> will terminate <strong>user</strong> belong to {selecteddetailpop.school} school. click conform to remove</p>
                                )
                            }
                            <button onClick={removerbyadmin} className='w-full rounded-xl bg-red-600 py-3 text-sm font-semibold text-white transition hover:bg-red-700' disabled={removeanime}>{removeanime ? 'deleting...' : 'Confirm removal'}</button>
                        </motion.div>
                    </motion.div>
                )
            }
            {
                (pulse) ? <Pulsecomponent /> :
                    <div className="card overflow-hidden">
                    <DataTable columns={columns} data={filterText} direction="auto"
                        fixedHeaderScrollHeight="100%"
                        pagination
                        responsive
                        subHeaderAlign="right"
                        subHeaderWrap
                        customStyles={customStyles}
                        theme='edulearntable'
                        paginationResetDefaultPage={true}
                        highlightOnHover={hoverstyle}
                        onRowClicked={RowSelected}
                    />
                    </div>
            }
        </div>
    )
}

export default UserProvider


const Pulsecomponent = () => <TableSkeleton />
