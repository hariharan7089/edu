import React, { useId } from 'react'
import { webName } from './globalDetails'

/**
 * Brand mark: a rounded violet tile with an open-book "M" and a spark
 * (the AI voice). Pure SVG, so it stays sharp at any size.
 */
export function LogoMark({ size = 36, className = '' }) {
    const id = useId().replace(/:/g, '')
    return (
        <svg width={size} height={size} viewBox="0 0 48 48" fill="none" xmlns="http://www.w3.org/2000/svg" className={className} aria-hidden="true">
            <defs>
                <linearGradient id={`lg-${id}`} x1="4" y1="2" x2="46" y2="46" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#5a3872" />
                    <stop offset=".55" stopColor="#8a58ad" />
                    <stop offset="1" stopColor="#d946ef" />
                </linearGradient>
                <linearGradient id={`sh-${id}`} x1="24" y1="0" x2="24" y2="26" gradientUnits="userSpaceOnUse">
                    <stop stopColor="#fff" stopOpacity=".28" />
                    <stop offset="1" stopColor="#fff" stopOpacity="0" />
                </linearGradient>
            </defs>
            <rect width="48" height="48" rx="13" fill={`url(#lg-${id})`} />
            <rect width="48" height="26" rx="13" fill={`url(#sh-${id})`} />
            {/* open book whose pages form an M */}
            <path d="M12 35V17.5c0-.9 1-1.4 1.7-.8L24 25.5l10.3-8.8c.7-.6 1.7-.1 1.7.8V35" stroke="#fff" strokeWidth="4.2" strokeLinecap="round" strokeLinejoin="round" />
            <path d="M24 25.5V36" stroke="#fff" strokeOpacity=".55" strokeWidth="2.4" strokeLinecap="round" />
            {/* spark = AI voice */}
            <circle cx="36.5" cy="11" r="3.6" fill="#fbbf24" />
        </svg>
    )
}

/**
 * Full logo: mark + wordmark. `tone="light"` for dark backgrounds.
 */
export default function Logo({ size = 36, showText = true, tone = 'dark', className = '', textClassName = '' }) {
    return (
        <span className={`inline-flex items-center gap-2.5 ${className}`}>
            <LogoMark size={size} />
            {showText && (
                <span
                    className={`font-extrabold tracking-tight ${tone === 'light' ? 'text-white' : 'text-ink'} ${textClassName}`}
                    style={{ fontSize: Math.round(size * 0.56) }}
                >
                    {webName}
                </span>
            )}
        </span>
    )
}
