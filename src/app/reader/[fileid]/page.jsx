'use client'
import { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import Link from "next/link";
import Image from "next/image";
import axios from "axios";
import { useSearchParams } from "next/navigation";
import { getDownloadURL, ref } from "firebase/storage";
import { db } from "@/firebase/firebase";
import PdfViewer from '@/app/components/readercomp/Renderpdf'
import { Bone } from "@/app/components/Skeletons";
import {
  HiOutlineArrowLeft, HiOutlineDocumentText, HiOutlineSpeakerWave, HiPlay, HiPause,
  HiOutlineExclamationTriangle,
} from "react-icons/hi2";
import { MdReplay10, MdForward10 } from "react-icons/md";

// Narration voices made for every uploaded file (file id + voice key in storage)
const VOICES = [
  { key: 'H', name: 'Mia', path: '/ai Images/4.jpeg' },
  { key: 'A', name: 'Jack', path: '/ai Images/1.jpeg' },
  { key: 'F', name: 'Riya', path: '/ai Images/2.jpg' },
  { key: 'J', name: 'Steven', path: '/ai Images/3.jpg' },
]
const SPEEDS = [0.75, 1, 1.25, 1.5, 2]
const VIEWS = [
  { key: 'normal', label: 'Normal', style: 'none' },
  { key: 'mirror', label: 'Mirrored', style: 'scaleX(-1)' },
  { key: 'flip', label: 'Upside down', style: 'rotate(180deg)' },
]

function formatTime(secs) {
  if (!Number.isFinite(secs)) return '0:00'
  const m = Math.floor(secs / 60)
  const s = Math.floor(secs % 60)
  return `${m}:${String(s).padStart(2, '0')}`
}

// Index of the word being spoken at `ms` (words are sorted by start time)
function wordAt(words, ms) {
  let lo = 0, hi = words.length - 1, found = -1
  while (lo <= hi) {
    const mid = (lo + hi) >> 1
    if (words[mid].start <= ms) { found = mid; lo = mid + 1 } else hi = mid - 1
  }
  return found
}

function ListenView({ fileId }) {
  const [voice, setVoice] = useState(VOICES[0])
  const [audioUrl, setAudioUrl] = useState(null)
  const [words, setWords] = useState([])
  const [state, setState] = useState('loading') // loading | ready | missing
  const [playing, setPlaying] = useState(false)
  const [time, setTime] = useState(0)
  const [duration, setDuration] = useState(0)
  const [speed, setSpeed] = useState(1)
  const [view, setView] = useState(VIEWS[0])
  const audioRef = useRef(null)
  const resumeRef = useRef(null) // { ratio, play } carried across a voice change
  const wordRefs = useRef([])

  // Load this voice's audio and transcript from storage
  useEffect(() => {
    let cancelled = false
    setState('loading')
    ;(async () => {
      try {
        // Audio plays straight from storage; the transcript comes through the app's server
        const [aUrl, { data }] = await Promise.all([
          getDownloadURL(ref(db, `audio/${fileId}${voice.key}`)),
          axios.get('/api/files/content', { params: { id: fileId, kind: 'transcript', voice: voice.key } }),
        ])
        if (cancelled) return
        setAudioUrl(aUrl)
        setWords(Array.isArray(data?.words) ? data.words : [])
        setState('ready')
      } catch {
        if (!cancelled) setState('missing')
      }
    })()
    return () => { cancelled = true }
  }, [fileId, voice])

  // Smooth word tracking while playing
  useEffect(() => {
    if (!playing) return
    let raf
    const tick = () => {
      if (audioRef.current) setTime(audioRef.current.currentTime)
      raf = requestAnimationFrame(tick)
    }
    raf = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(raf)
  }, [playing])

  useEffect(() => { if (audioRef.current) audioRef.current.playbackRate = speed }, [speed, audioUrl])

  const current = useMemo(() => wordAt(words, time * 1000), [words, time])

  // Keep the spoken word on screen
  useEffect(() => {
    if (!playing || current < 0) return
    const el = wordRefs.current[current]
    if (!el) return
    const r = el.getBoundingClientRect()
    if (r.top < 140 || r.bottom > window.innerHeight - 170) el.scrollIntoView({ block: 'center', behavior: 'smooth' })
  }, [current, playing])

  const toggle = useCallback(() => {
    const a = audioRef.current
    if (!a) return
    if (a.paused) a.play().catch(() => { }); else a.pause()
  }, [])

  const seek = (secs) => {
    const a = audioRef.current
    if (!a) return
    a.currentTime = Math.max(0, Math.min(secs, a.duration || secs))
    setTime(a.currentTime)
  }

  const changeVoice = (v) => {
    if (v.key === voice.key) return
    const a = audioRef.current
    if (a && a.duration) resumeRef.current = { ratio: a.currentTime / a.duration, play: !a.paused }
    a?.pause()
    setVoice(v)
  }

  // Space bar plays and pauses
  useEffect(() => {
    const onKey = (e) => {
      if (e.code !== 'Space' || ['INPUT', 'SELECT', 'TEXTAREA', 'BUTTON'].includes(e.target.tagName)) return
      e.preventDefault()
      toggle()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [toggle])

  const progress = duration ? (time / duration) * 100 : 0

  return (
    <div className="pb-44">
      {/* Voice picker */}
      <div className="mx-auto flex max-w-3xl flex-wrap items-center gap-2 px-4 pt-6 sm:px-6">
        <span className="mr-1 text-sm font-medium text-ink-muted">Voice</span>
        {VOICES.map((v) => {
          const active = v.key === voice.key
          return (
            <button key={v.key} type="button" onClick={() => changeVoice(v)} aria-pressed={active}
              className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-3 text-sm font-medium transition ${active ? 'border-brand-300 bg-brand-50 text-brand-800 ring-2 ring-brand-200' : 'border-zinc-200 bg-white text-ink-soft hover:border-zinc-300 hover:text-ink'}`}>
              <Image src={v.path} alt="" width={28} height={28} className="h-7 w-7 rounded-full object-cover" />
              {v.name}
            </button>
          )
        })}
      </div>

      {/* Transcript */}
      <article className="mx-auto mt-5 max-w-3xl px-4 sm:px-6">
        <div className="rounded-3xl border border-zinc-200/80 bg-white p-6 shadow-soft sm:p-10">
          {state === 'loading' && (
            <div className="flex flex-col gap-3" aria-busy="true" aria-label="Loading narration">
              <Bone className="h-4 w-full" /><Bone className="h-4 w-11/12" /><Bone className="h-4 w-full" /><Bone className="h-4 w-3/4" />
              <Bone className="mt-3 h-4 w-full" /><Bone className="h-4 w-5/6" /><Bone className="h-4 w-2/3" />
            </div>
          )}
          {state === 'missing' && (
            <div className="flex flex-col items-center gap-3 py-10 text-center">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-50 text-2xl text-amber-600"><HiOutlineExclamationTriangle /></span>
              <p className="font-semibold text-ink">Narration isn't ready for this voice</p>
              <p className="max-w-sm text-sm text-ink-muted">Audio is made after a file is uploaded and can take a few minutes. Try another voice, or read the PDF for now.</p>
            </div>
          )}
          {state === 'ready' && (
            <div style={{ transform: view.style }} className="text-lg leading-[2.1] sm:text-xl">
              {words.length === 0 && <p className="text-ink-muted">This narration has no transcript.</p>}
              {words.map((w, i) => (
                <span key={i} ref={(el) => (wordRefs.current[i] = el)}
                  onClick={() => seek(w.start / 1000)}
                  className={`cursor-pointer rounded-md px-[3px] py-0.5 transition-colors duration-150 ${i === current ? 'bg-brand-600 text-white' : i < current ? 'text-ink' : 'text-zinc-400 hover:text-ink-soft'}`}>
                  {w.text}{' '}
                </span>
              ))}
            </div>
          )}
        </div>
      </article>

      {/* Player */}
      <div className="fixed inset-x-0 bottom-0 z-20 border-t border-zinc-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-3xl flex-col gap-2 px-4 pb-4 pt-3 sm:px-6">
          <div className="flex items-center gap-3 text-xs font-medium tabular-nums text-ink-muted">
            <span className="w-10">{formatTime(time)}</span>
            <input type="range" min={0} max={duration || 0} step="0.1" value={Math.min(time, duration || 0)}
              onChange={(e) => seek(parseFloat(e.target.value))} aria-label="Seek" disabled={state !== 'ready'}
              className="reader-seek h-1.5 flex-1 cursor-pointer appearance-none rounded-full"
              style={{ background: `linear-gradient(to right, #6a4385 ${progress}%, #e4e4e7 ${progress}%)` }} />
            <span className="w-10 text-right">{formatTime(duration)}</span>
          </div>
          <div className="flex items-center justify-between gap-2">
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <span className="hidden sm:inline">Speed</span>
              <select value={speed} onChange={(e) => setSpeed(Number(e.target.value))} className="w-[4.25rem] sm:w-auto rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm font-medium text-ink">
                {SPEEDS.map((s) => <option key={s} value={s}>{s}×</option>)}
              </select>
            </label>
            <div className="flex items-center gap-1 sm:gap-4">
              <button type="button" onClick={() => seek(time - 10)} aria-label="Back 10 seconds" disabled={state !== 'ready'}
                className="grid h-11 w-11 place-items-center rounded-full text-2xl text-ink-soft hover:bg-zinc-100 disabled:opacity-40"><MdReplay10 /></button>
              <button type="button" onClick={toggle} aria-label={playing ? 'Pause' : 'Play'} disabled={state !== 'ready'}
                className="grid h-14 w-14 place-items-center rounded-full bg-brand-600 text-3xl text-white shadow-lift transition hover:bg-brand-700 active:scale-95 disabled:opacity-40">
                {playing ? <HiPause /> : <HiPlay className="translate-x-[2px]" />}
              </button>
              <button type="button" onClick={() => seek(time + 10)} aria-label="Forward 10 seconds" disabled={state !== 'ready'}
                className="grid h-11 w-11 place-items-center rounded-full text-2xl text-ink-soft hover:bg-zinc-100 disabled:opacity-40"><MdForward10 /></button>
            </div>
            <label className="flex items-center gap-2 text-sm text-ink-muted">
              <span className="hidden sm:inline">Text</span>
              <select value={view.key} onChange={(e) => setView(VIEWS.find((v) => v.key === e.target.value))} className="w-[6.75rem] sm:w-auto rounded-lg border border-zinc-200 bg-white px-2 py-1.5 text-sm font-medium text-ink">
                {VIEWS.map((v) => <option key={v.key} value={v.key}>{v.label}</option>)}
              </select>
            </label>
          </div>
        </div>
        {audioUrl && (
          <audio ref={audioRef} src={audioUrl} preload="metadata"
            onPlay={() => setPlaying(true)}
            onPause={() => setPlaying(false)}
            onEnded={() => setPlaying(false)}
            onTimeUpdate={(e) => { if (!playing) setTime(e.currentTarget.currentTime) }}
            onLoadedMetadata={(e) => {
              const a = e.currentTarget
              setDuration(a.duration)
              a.playbackRate = speed
              const resume = resumeRef.current
              resumeRef.current = null
              if (resume) {
                a.currentTime = resume.ratio * a.duration
                setTime(a.currentTime)
                if (resume.play) a.play().catch(() => { })
              } else setTime(0)
            }} />
        )}
      </div>
    </div>
  )
}

function Page({ params }) {
  const fileId = params.fileid
  const name = useSearchParams().get('name')
  const [mode, setMode] = useState('read')
  const tabs = [
    { key: 'read', label: 'Read', icon: <HiOutlineDocumentText /> },
    { key: 'listen', label: 'Listen', icon: <HiOutlineSpeakerWave /> },
  ]

  return (
    <div className="min-h-screen bg-[--surface]">
      <header className="sticky top-0 z-30 border-b border-zinc-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center gap-3 px-3 sm:px-5">
          <Link href="/dashboard/library" aria-label="Back to library"
            className="grid h-10 w-10 shrink-0 place-items-center rounded-xl text-xl text-ink-soft transition hover:bg-zinc-100 hover:text-ink">
            <HiOutlineArrowLeft />
          </Link>
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-semibold text-ink sm:text-base">{name || 'Document'}</p>
            <p className="hidden text-xs text-ink-muted sm:block">Shared library</p>
          </div>
          <div role="tablist" aria-label="Reading mode" className="flex shrink-0 rounded-xl bg-zinc-100 p-1">
            {tabs.map((t) => (
              <button key={t.key} role="tab" type="button" aria-selected={mode === t.key} onClick={() => setMode(t.key)}
                className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${mode === t.key ? 'bg-white text-brand-700 shadow-sm' : 'text-ink-muted hover:text-ink'}`}>
                <span className="text-base">{t.icon}</span>{t.label}
              </button>
            ))}
          </div>
        </div>
      </header>

      {mode === 'read'
        ? <main className="h-[calc(100vh-4rem)]"><PdfViewer fileId={fileId} /></main>
        : <main><ListenView fileId={fileId} /></main>}
    </div>
  )
}

export default Page
