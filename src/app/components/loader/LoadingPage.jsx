'use client'
import React from 'react'
import { motion } from 'framer-motion'
import { LogoMark } from '../Logo'
import { webName } from '../globalDetails'

/**
 * Full-screen loader: the logo mark with a soft pulsing halo and a
 * "voice" equaliser underneath — a nod to the app's AI voice notes.
 */
function LoaderPage({ label = 'Loading' }) {
    const bars = [0.55, 1, 0.7, 0.9, 0.5]
    return (
        <div role="status" aria-live="polite" className='fixed inset-0 z-[70] grid place-items-center bg-white/80 backdrop-blur-md'>
            <motion.div
                initial={{ opacity: 0, scale: .96 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ duration: .3 }}
                className="flex flex-col items-center gap-6"
            >
                <div className="relative grid place-items-center">
                    <motion.span
                        className="absolute h-24 w-24 rounded-[28px] bg-brand-400/30"
                        animate={{ scale: [1, 1.35], opacity: [.6, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut' }}
                    />
                    <motion.span
                        className="absolute h-24 w-24 rounded-[28px] bg-fuchsia-400/25"
                        animate={{ scale: [1, 1.35], opacity: [.6, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeOut', delay: .8 }}
                    />
                    <motion.div
                        animate={{ y: [0, -4, 0] }}
                        transition={{ duration: 1.6, repeat: Infinity, ease: 'easeInOut' }}
                        className="relative drop-shadow-xl"
                    >
                        <LogoMark size={72} />
                    </motion.div>
                </div>

                <div className="flex h-6 items-end gap-1" aria-hidden>
                    {bars.map((h, i) => (
                        <motion.span
                            key={i}
                            className="w-1.5 rounded-full bg-gradient-to-t from-brand-600 to-fuchsia-500"
                            animate={{ height: [`${h * 30}%`, '100%', `${h * 30}%`] }}
                            transition={{ duration: .9, repeat: Infinity, ease: 'easeInOut', delay: i * .12 }}
                            style={{ height: `${h * 30}%` }}
                        />
                    ))}
                </div>

                <p className="text-sm font-medium text-ink-muted">
                    {label}<span className="sr-only"> {webName}</span>
                    <motion.span animate={{ opacity: [0, 1, 0] }} transition={{ duration: 1.2, repeat: Infinity }}>…</motion.span>
                </p>
            </motion.div>
        </div>
    )
}

export default LoaderPage
