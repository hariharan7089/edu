import React, { useState } from 'react'
import { HiOutlineCheckCircle, HiOutlineClipboardDocument, HiOutlineClipboardDocumentCheck } from 'react-icons/hi2'

// Shown once after an account is created: the temporary password and whether it was emailed.
export default function CreatedNotice({ result, onDone }) {
    const [copied, setCopied] = useState(false)
    const copy = async () => {
        try {
            await navigator.clipboard.writeText(result.tempPassword)
            setCopied(true)
            setTimeout(() => setCopied(false), 2000)
        } catch { }
    }
    return (
        <div className='flex flex-col gap-4'>
            <div className='flex items-start gap-3'>
                <span className='grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-emerald-50 text-2xl text-emerald-600'><HiOutlineCheckCircle /></span>
                <div>
                    <p className='font-semibold text-ink'>Account created for {result.name}</p>
                    <p className='mt-1 text-sm text-ink-muted'>
                        {result.emailed
                            ? <>We emailed <strong className='font-medium text-ink'>{result.email}</strong> their temporary password.</>
                            : <>We couldn't send the welcome email. Give {result.name} this temporary password privately.</>}
                    </p>
                </div>
            </div>
            <div className='rounded-xl border border-zinc-200 bg-zinc-50 p-3'>
                <p className='text-xs font-medium uppercase tracking-wide text-ink-muted'>Temporary password</p>
                <div className='mt-1.5 flex items-center justify-between gap-3'>
                    <code className='select-all break-all font-mono text-base text-ink'>{result.tempPassword}</code>
                    <button type='button' onClick={copy} className='btn-ghost shrink-0 px-3 py-1.5 text-sm'>
                        {copied ? <><HiOutlineClipboardDocumentCheck /> Copied</> : <><HiOutlineClipboardDocument /> Copy</>}
                    </button>
                </div>
                <p className='mt-2 text-xs text-ink-muted'>It's shown only this once. They should change it after signing in.</p>
            </div>
            <button type='button' onClick={onDone} className='btn-primary w-full py-3'>Done</button>
        </div>
    )
}
