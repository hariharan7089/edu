'use client'
import React, { useState, useEffect, useContext } from 'react';
import { motion } from 'framer-motion';
import { AiOutlineCheckCircle, AiOutlineCloseCircle, AiOutlineDown, AiOutlineLeft, AiOutlineRight } from 'react-icons/ai';
import { useSession } from 'next-auth/react';
import { UserContext } from '@/ContextUser';
import useSWR from 'swr';

const MemberRequestPage = () => {
    const { data: session } = useSession()
    const { setToggleRequest } = useContext(UserContext);
    const [selectedAccountFromRequest, setselectedAccountFromRequest] = useState('');
    const [counter, setCounter] = useState(1)
    const [error, setError] = useState('')
    const [requestCount, setRequestCount] = useState(0)
    const role = session?.user?.role == "admin" ? "" : "student"
    const fetchMemberRequesthandler = async () => {
        try {
            const response = await fetch('/api/memberRequest', {
                method: 'PUT',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({ school: session?.user?.school, role })
            });
            if (response.status === 400) {
                setError("there is no request action");
                return
            }
            setError('');
            const data = await response.json();
            return data
        } catch (error) {
        }
    };
    const { data: memberRequesthandler, isLoading: datafetcher, mutate } = useSWR('request fetch', fetchMemberRequesthandler)
    const handleDecline = async (id) => {
        try {
            const response = await fetch(`/api/memberrequestevent`, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ accid: id, event: 0 })
            });
            if (response.status === 200) {
                mutate([])
                return;
            }
        } catch (error) {
            console.error('Error declining member request:', error);
        }
    };
    const handleAccept = async (id) => {
        try {
            const response = await fetch(`/api/memberrequestevent`, {
                method: 'POST',
                headers: {
                    "Content-Type": 'application/json'
                },
                body: JSON.stringify({ accid: id, event: 1 })
            });
            if (response.status === 200) {
                mutate([])
                return;
            }
        } catch (error) {
            console.error('Error declining member request:', error);
        }
    };

    const toggleShowAccInfo = (id) => {
        if (id == selectedAccountFromRequest) {
            setselectedAccountFromRequest(null);
            return
        }
        setselectedAccountFromRequest(id)
    };
    return (
        <div onClick={() => setToggleRequest(false)} className='fixed inset-0 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm'>
        <div role="dialog" aria-modal="true" onClick={(e) => e.stopPropagation()} className='flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl'>
            <div className="flex items-center justify-between gap-4 border-b border-zinc-100 p-5">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-ink-muted">Pending approval</p>
                    <h1 className="text-lg font-bold text-ink">Member Requests</h1>
                </div>
                <button aria-label="Close" onClick={() => { setToggleRequest(false); }} className="grid h-9 w-9 place-items-center rounded-lg text-xl text-ink-muted hover:bg-zinc-100 hover:text-ink">
                    <AiOutlineCloseCircle />
                </button>
            </div>
            <div className="flex w-full flex-col gap-2 overflow-y-auto p-4">
                {
                    error && (
                        <p className='rounded-xl bg-zinc-50 px-4 py-10 text-center text-sm text-ink-muted'>{error}</p>
                    )
                }
                {Array.isArray(memberRequesthandler) && memberRequesthandler.filter(Boolean).length === 0 && !error && (
                    <div className='flex flex-col items-center gap-2 py-12 text-center'>
                        <span className='grid h-12 w-12 place-items-center rounded-2xl bg-emerald-50 text-2xl text-emerald-600'><AiOutlineCheckCircle /></span>
                        <p className='font-semibold text-ink'>You're all caught up</p>
                        <p className='text-sm text-ink-muted'>New requests will show up here.</p>
                    </div>
                )}
                {
                    !memberRequesthandler ? "" : memberRequesthandler.map((request, i) => {
                        if (request) {
                            return <div key={request._id} className="cursor-pointer rounded-xl border border-zinc-200/70 bg-white p-2 transition hover:border-zinc-300 hover:shadow-soft">
                                <div className="flex items-center justify-between">
                                    <div className="flex w-full min-w-0 items-center gap-3 px-2 py-2" onClick={() => { toggleShowAccInfo(i) }}>
                                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-brand-100 text-sm font-bold uppercase text-brand-700">{(request.name || '?').charAt(0)}</span>
                                        <div className="min-w-0">
                                            <p className="truncate font-semibold text-ink">{request.name}</p>
                                            <p className="truncate text-xs text-ink-muted">{request.schoolname}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="flex gap-2 py-2 pr-2">
                                            <button onClick={() => handleAccept(request._id)} className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-100 hover:bg-emerald-100">
                                                <AiOutlineCheckCircle /> Accept
                                            </button>
                                            <button onClick={() => handleDecline(request._id)} className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold text-red-600 ring-1 ring-inset ring-red-100 hover:bg-red-50">
                                                <AiOutlineCloseCircle /> Decline
                                            </button>
                                        </div>
                                    </div>
                                </div>
                                <motion.div
                                    initial={{ opacity: 0 }}
                                    animate={{ opacity: 1, height: selectedAccountFromRequest === i ? "fit-content" : 0 }}
                                    className="overflow-hidden"
                                >
                                    <div className="mx-2 mb-2 grid gap-2 rounded-xl bg-zinc-50 p-3 text-sm">
                                        <div className="flex w-full items-start gap-4">
<p className="w-28 shrink-0 text-ink-muted">Email</p>
<p className="w-full font-medium text-ink">{request.email}</p>
                                        </div>
                                        <div className="flex w-full items-start gap-4">
<p className="w-28 shrink-0 text-ink-muted">User Type</p>
<p className="w-full font-medium text-ink">{request.role}</p>
                                        </div>
                                        <div className="flex w-full items-start gap-4">
<p className="w-28 shrink-0 text-ink-muted">Grade</p>
<p className="w-full font-medium text-ink">Grade {request.grade}</p>
                                        </div>
                                        <div className="flex w-full items-start gap-4">
<p className="w-28 shrink-0 text-ink-muted">Description</p>
<p className="w-full font-medium text-ink">{request.description}</p>
                                        </div>
                                    </div>
                                </motion.div>
                            </div>
                        } else {
                            return
                        }
                    })
                }
            </div>
        </div>
        </div>
    );
};

export default MemberRequestPage;

