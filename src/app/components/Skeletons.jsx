'use client'
import React from 'react'

/** Shimmering placeholder block. */
export function Bone({ className = '' }) {
    return <span aria-hidden className={`skeleton block ${className}`} />
}

/** Member table placeholder: header row plus rows with avatar, name, email, grade and role pill. */
export function TableSkeleton({ rows = 8 }) {
    return (
        <div role="status" aria-label="Loading members" className="card w-full overflow-hidden">
            <div className="flex items-center gap-6 border-b border-zinc-100 bg-zinc-50/70 px-5 py-3.5">
                <Bone className="h-3 w-16" />
                <Bone className="ml-auto hidden h-3 w-20 sm:block" />
                <Bone className="hidden h-3 w-14 md:block" />
                <Bone className="h-3 w-12" />
            </div>
            {Array.from({ length: rows }).map((_, i) => (
                <div key={i} className="flex items-center gap-4 border-b border-zinc-100 px-5 py-3.5 last:border-0">
                    <Bone className="h-9 w-9 shrink-0 rounded-full" />
                    <div className="flex min-w-0 flex-1 flex-col gap-2">
                        <Bone className="h-3 w-[38%] max-w-[180px]" />
                        <Bone className="h-2.5 w-[55%] max-w-[240px] sm:hidden" />
                    </div>
                    <Bone className="hidden h-3 w-44 sm:block" />
                    <Bone className="hidden h-3 w-14 md:block" />
                    <Bone className="h-6 w-16 rounded-full" />
                </div>
            ))}
            <span className="sr-only">Loading…</span>
        </div>
    )
}

/** Library file row placeholder: file icon, title and meta line, action buttons. */
export function FileRowSkeleton() {
    return (
        <div aria-hidden className="flex w-full items-center gap-4 rounded-2xl border border-zinc-200/70 bg-white p-4">
            <Bone className="h-11 w-11 shrink-0 rounded-xl" />
            <div className="flex min-w-0 flex-1 flex-col gap-2">
                <Bone className="h-3.5 w-[45%] max-w-[320px]" />
                <Bone className="h-2.5 w-[25%] max-w-[160px]" />
            </div>
            <Bone className="hidden h-9 w-9 rounded-lg sm:block" />
            <Bone className="h-9 w-9 rounded-lg" />
        </div>
    )
}

/** Whole dashboard frame shown while the login session loads, so nothing jumps once it arrives. */
export function DashboardShellSkeleton() {
    return (
        <div role="status" aria-label="Loading dashboard" className="flex h-screen flex-col overflow-hidden bg-[--surface]">
            <div className="flex h-16 shrink-0 items-center gap-3 border-b border-zinc-200/70 bg-white px-4">
                <Bone className="h-10 w-10 rounded-xl" />
                <Bone className="skeleton-brand h-8 w-8 rounded-[10px]" />
                <Bone className="hidden h-4 w-20 md:block" />
                <Bone className="ml-auto h-10 w-40 rounded-xl md:mx-auto md:w-72" />
                <Bone className="hidden h-10 w-28 rounded-xl md:block" />
            </div>
            <div className="flex min-h-0 flex-1">
                <div className="hidden w-[260px] shrink-0 flex-col gap-3 border-r border-zinc-200/70 bg-white px-3 py-4 md:flex">
                    <Bone className="skeleton-brand h-11 w-full rounded-xl" />
                    <Bone className="mt-4 h-2.5 w-20" />
                    <Bone className="h-9 w-full rounded-xl" />
                    <Bone className="h-9 w-full rounded-xl" />
                    <Bone className="mt-4 h-2.5 w-16" />
                    <Bone className="h-9 w-full rounded-xl" />
                    <div className="mt-auto flex items-center gap-3 border-t border-zinc-200/70 pt-3">
                        <Bone className="h-9 w-9 rounded-full" />
                        <div className="flex flex-1 flex-col gap-2">
                            <Bone className="h-3 w-24" />
                            <Bone className="h-2.5 w-16" />
                        </div>
                    </div>
                </div>
                <div className="min-w-0 flex-1 overflow-hidden p-4 md:p-6 lg:p-8">
                    <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
                        <div className="flex flex-col gap-2.5">
                            <Bone className="h-7 w-40" />
                            <Bone className="h-3 w-64 max-w-full" />
                        </div>
                        <div className="flex gap-2">
                            <Bone className="h-9 w-28 rounded-xl" />
                            <Bone className="h-9 w-24 rounded-xl" />
                        </div>
                    </div>
                    <TableSkeleton rows={7} />
                </div>
            </div>
            <span className="sr-only">Loading…</span>
        </div>
    )
}
