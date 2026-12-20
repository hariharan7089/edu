'use client'
import React from 'react'
import Link from 'next/link'
import { AnimatePresence, motion } from 'framer-motion'
import { HiOutlineExclamationCircle, HiCheckCircle } from 'react-icons/hi2'
import Logo from './Logo'
import { webName } from './globalDetails'

/**
 * Split-screen layout shared by the public account pages (request forms,
 * forgot / reset password): a brand panel on large screens and the form on
 * the right. `size="lg"` gives the form more room for two-column forms.
 */
export default function AuthShell({ panelTitle, panelText, panelItems = [], panelFooter, eyebrow, title, subtitle, size = 'sm', children, below }) {
    return (
        <div className="grid min-h-screen bg-white lg:grid-cols-[minmax(380px,5fr)_7fr]">
            {/* Brand panel */}
            <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-800 via-brand-600 to-fuchsia-600 p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-12">
                <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,.18),transparent_40%),radial-gradient(circle_at_85%_85%,rgba(255,255,255,.12),transparent_45%)]" />
                <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />

                <Link href="/" className="relative w-fit"><Logo size={40} tone="light" /></Link>

                <div className="relative">
                    <h2 className="text-3xl font-bold leading-tight tracking-tight xl:text-4xl">{panelTitle}</h2>
                    {panelText && <p className="mt-4 max-w-md text-brand-100">{panelText}</p>}
                    {panelItems.length > 0 && (
                        <ul className="mt-8 flex flex-col gap-4">
                            {panelItems.map((item, i) => (
                                <li key={i} className="flex gap-3">
                                    <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-white/10 text-lg ring-1 ring-white/20 backdrop-blur">{item.icon}</span>
                                    <div>
                                        <p className="font-semibold">{item.title}</p>
                                        {item.text && <p className="text-sm text-brand-100">{item.text}</p>}
                                    </div>
                                </li>
                            ))}
                        </ul>
                    )}
                </div>

                <div className="relative text-sm text-brand-200">{panelFooter || <>&copy; {new Date().getFullYear()} {webName}</>}</div>
            </aside>

            {/* Content */}
            <main className="relative flex justify-center px-5 py-10 sm:px-8 lg:items-center lg:py-16">
                <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50 to-transparent lg:hidden" />
                <div className={`relative w-full ${size === 'lg' ? 'max-w-2xl' : 'max-w-sm'}`}>
                    <Link href="/" className="mb-10 flex w-fit lg:hidden"><Logo size={40} /></Link>
                    {eyebrow && <span className="chip">{eyebrow}</span>}
                    {title && <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">{title}</h1>}
                    {subtitle && <div className="mt-2 text-sm leading-relaxed text-ink-muted">{subtitle}</div>}
                    <div className="mt-8">{children}</div>
                    {below && <div className="mt-10 border-t border-zinc-200 pt-6 text-sm text-ink-muted">{below}</div>}
                </div>
            </main>
        </div>
    )
}

/** Inline error / success message with a small animation. */
export function FormAlert({ type = 'error', children }) {
    return (
        <AnimatePresence mode="wait">
            {children && (
                <motion.p
                    key={String(children)}
                    role={type === 'error' ? 'alert' : 'status'}
                    initial={{ opacity: 0, y: -4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -4 }}
                    className={`flex items-start gap-2 rounded-xl border px-3 py-2.5 text-sm ${type === 'error' ? 'border-red-200 bg-red-50 text-red-700' : 'border-emerald-200 bg-emerald-50 text-emerald-700'}`}
                >
                    {type === 'error' ? <HiOutlineExclamationCircle className="mt-0.5 shrink-0 text-base" /> : <HiCheckCircle className="mt-0.5 shrink-0 text-base" />}
                    <span>{children}</span>
                </motion.p>
            )}
        </AnimatePresence>
    )
}

/** Label + control wrapper. */
export function Field({ label, htmlFor, hint, error, children, className = '' }) {
    return (
        <div className={`flex flex-col gap-1.5 ${className}`}>
            <label htmlFor={htmlFor} className="text-sm font-medium text-ink">{label}</label>
            {children}
            {error ? <p className="text-xs text-red-600">{error}</p> : hint ? <p className="text-xs text-ink-muted">{hint}</p> : null}
        </div>
    )
}
