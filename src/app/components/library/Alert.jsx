import React, { useEffect } from 'react'
import { createPortal } from 'react-dom'
import { HiOutlineExclamationTriangle } from 'react-icons/hi2'

// Simple modal message for library problems (bad file type, failed upload…)
function Alert({ msg, title = "Something went wrong", click }) {
  const close = () => click({ state: false, message: '' })
  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  })
  if (typeof document === 'undefined') return null
  return createPortal(
    <div className='relative z-[60]'>
      <div className='fixed inset-0 bg-zinc-900/40 backdrop-blur-sm' onClick={close} />
      <div className='fixed inset-0 grid place-items-center p-4 pointer-events-none'>
        <div role='alertdialog' aria-modal='true' aria-labelledby='lib-alert-title' aria-describedby='lib-alert-msg'
          className='pointer-events-auto w-full max-w-sm rounded-2xl bg-white p-6 shadow-2xl'>
          <span className='grid h-11 w-11 place-items-center rounded-xl bg-amber-50 text-2xl text-amber-600'><HiOutlineExclamationTriangle /></span>
          <h2 id='lib-alert-title' className='mt-4 text-lg font-bold tracking-tight text-ink'>{title}</h2>
          <p id='lib-alert-msg' className='mt-1.5 text-sm leading-relaxed text-ink-muted'>{msg}</p>
          <button type='button' autoFocus className='btn-primary mt-5 w-full py-2.5' onClick={close}>OK</button>
        </div>
      </div>
    </div>,
    document.body
  )
}

export default Alert
