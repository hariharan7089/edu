"use client";
import { UserContext } from "@/ContextUser";
import { useSession } from "next-auth/react";
import React, { useContext, useEffect, useMemo, useState } from "react";
import { motion } from "framer-motion";
import { HiOutlineXMark, HiOutlineEnvelope, HiOutlineAcademicCap, HiOutlineUserGroup, HiOutlineSquares2X2 } from "react-icons/hi2";
import { Bone } from "../Skeletons";

const GRADES = Array.from({ length: 12 }, (_, i) => i + 1);

function initials(name = "") {
  const words = name.trim().split(/\s+/).filter(Boolean);
  return ((words[0]?.[0] || "") + (words[1]?.[0] || "")).toUpperCase() || "S";
}

function StatTile({ icon, label, value, tone, loading }) {
  return (
    <div className="flex flex-col items-start gap-2 rounded-2xl border border-zinc-200/70 bg-white p-3 sm:flex-row sm:items-center sm:gap-3 sm:p-3.5">
      <span className={`grid h-9 w-9 shrink-0 place-items-center rounded-xl text-lg sm:h-10 sm:w-10 sm:text-xl ${tone}`}>{icon}</span>
      <div className="min-w-0">
        {loading ? <Bone className="mb-1.5 h-5 w-8" /> : <p className="text-xl font-bold leading-tight tabular-nums text-ink">{value}</p>}
        <p className="truncate text-xs text-ink-muted">{label}</p>
      </div>
    </div>
  );
}

/** Column chart of students per grade: one hue, counts shown only on non-empty grades, tooltip on hover. */
function GradeChart({ students, teachers }) {
  const [hover, setHover] = useState(null);
  const max = Math.max(1, ...students);
  const total = students.reduce((a, b) => a + b, 0);

  return (
    <div className="rounded-2xl border border-zinc-200/70 bg-white p-4">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-sm font-semibold text-ink">Students by grade</h3>
        <p className="hidden text-xs text-ink-muted sm:block">Hover a grade for details</p>
      </div>

      <div className="relative mt-4">
        {/* recessive guide lines */}
        <div aria-hidden className="pointer-events-none absolute inset-x-0 top-5 h-[104px]">
          <div className="absolute inset-x-0 top-0 border-t border-dashed border-zinc-100" />
          <div className="absolute inset-x-0 top-1/2 border-t border-dashed border-zinc-100" />
        </div>

        <div className="relative flex h-[144px] items-end gap-1.5" onMouseLeave={() => setHover(null)}>
          {GRADES.map((g, i) => {
            const count = students[i];
            const h = count ? Math.max(8, (count / max) * 104) : 4;
            const active = hover === i;
            return (
              <button
                key={g}
                type="button"
                onMouseEnter={() => setHover(i)}
                onFocus={() => setHover(i)}
                onBlur={() => setHover(null)}
                aria-label={`Grade ${g}: ${count} student${count === 1 ? "" : "s"}, ${teachers[i]} teacher${teachers[i] === 1 ? "" : "s"}`}
                className="group relative flex h-full flex-1 flex-col items-center justify-end outline-none"
              >
                {count > 0 && <span className="mb-1 text-xs font-semibold tabular-nums text-ink">{count}</span>}
                <motion.span
                  initial={{ height: 0 }}
                  animate={{ height: h }}
                  transition={{ duration: 0.5, delay: i * 0.03, ease: "easeOut" }}
                  className={`w-full max-w-[22px] rounded-t-[4px] transition-colors ${
                    count ? (active ? "bg-brand-700" : "bg-brand-500") : active ? "bg-zinc-300" : "bg-zinc-200"
                  } group-focus-visible:ring-2 group-focus-visible:ring-brand-300 group-focus-visible:ring-offset-2`}
                />
                {active && (
                  <span className="pointer-events-none absolute bottom-full z-10 mb-1 whitespace-nowrap rounded-lg bg-ink px-2.5 py-1.5 text-left text-xs text-white shadow-lg">
                    <span className="block font-semibold">Grade {g}</span>
                    <span className="block text-zinc-300">{count} student{count === 1 ? "" : "s"} · {teachers[i]} teacher{teachers[i] === 1 ? "" : "s"}</span>
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* baseline + grade axis */}
        <div className="border-t border-zinc-200" />
        <div aria-hidden className="mt-1.5 flex gap-1.5">
          {GRADES.map((g, i) => (
            <span key={g} className={`flex-1 text-center text-[11px] tabular-nums ${hover === i ? "font-semibold text-ink" : "text-ink-muted"}`}>{g}</span>
          ))}
        </div>

        {total === 0 && (
          <div className="absolute inset-x-0 top-10 flex justify-center">
            <p className="rounded-full bg-white px-3 py-1 text-xs text-ink-muted ring-1 ring-zinc-200">No students yet</p>
          </div>
        )}
      </div>

      {/* table view for screen readers */}
      <div className="sr-only">
        <table>
        <caption>Students and teachers per grade</caption>
        <thead><tr><th>Grade</th><th>Students</th><th>Teachers</th></tr></thead>
        <tbody>
          {GRADES.map((g, i) => <tr key={g}><td>{g}</td><td>{students[i]}</td><td>{teachers[i]}</td></tr>)}
        </tbody>
      </table>
      </div>
    </div>
  );
}

const SchoolInformation = () => {
  const [skldata, setskldata] = useState({});
  const [loading, setLoading] = useState(true);
  const [members, setMembers] = useState([]);
  const { data: session } = useSession();
  const { setShowSklInfo } = useContext(UserContext)

  useEffect(() => {
    const handler = async () => {
      try {
        const body = JSON.stringify({ school: session?.user?.school })
        const headers = { 'Content-Type': 'application/json' }
        const [res, rescount] = await Promise.all([
          fetch('/api/sklinfo', { method: 'PUT', headers, body }),
          fetch('/api/studentlist', { method: 'PUT', headers, body }),
        ])
        const memberdata = await rescount.json();
        setMembers(Array.isArray(memberdata) ? memberdata : [])
        const data = await res.json();
        setskldata(data || {})
      } catch (error) {
      } finally {
        setLoading(false)
      }
    }
    handler();
  }, [])

  useEffect(() => {
    const onKey = (e) => { if (e.key === 'Escape') setShowSklInfo(false) }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [setShowSklInfo])

  const { students, teachers, perGradeStudents, perGradeTeachers } = useMemo(() => {
    const s = members.filter((m) => m.role === 'student')
    const t = members.filter((m) => m.role === 'teacher')
    const count = (list) => GRADES.map((g) => list.filter((m) => Number(m.standard) === g).length)
    return { students: s.length, teachers: t.length, perGradeStudents: count(s), perGradeTeachers: count(t) }
  }, [members])

  const activeGrades = perGradeStudents.filter(Boolean).length
  const schoolName = skldata.schoolname || session?.user?.school || ''

  return (
    <motion.div
      initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
      onClick={() => setShowSklInfo(false)}
      className="fixed inset-0 grid place-items-center bg-zinc-900/40 p-4 backdrop-blur-sm"
    >
      <motion.div
        initial={{ opacity: 0, y: 16, scale: 0.98 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 16, scale: 0.98 }}
        transition={{ type: "spring", stiffness: 320, damping: 30 }}
        role="dialog" aria-modal="true" aria-labelledby="skl-title"
        onClick={(e) => e.stopPropagation()}
        className="relative flex max-h-[90vh] w-full max-w-xl flex-col overflow-y-auto overflow-x-hidden rounded-3xl bg-[--surface] shadow-2xl"
      >
        {/* banner */}
        <div className="relative h-28 shrink-0 overflow-hidden bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-500">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(#ffffff2e_1px,transparent_1px)] bg-[size:18px_18px]" />
          <div aria-hidden className="absolute -right-10 -top-16 h-48 w-48 rounded-full bg-white/10 blur-2xl" />
          <button aria-label="Close" onClick={() => setShowSklInfo(false)} className="absolute right-4 top-4 grid h-9 w-9 place-items-center rounded-full bg-white/15 text-xl text-white backdrop-blur transition hover:bg-white/25">
            <HiOutlineXMark />
          </button>
        </div>

        <div className="relative px-4 pb-4 sm:px-6 sm:pb-6">
          {/* crest + identity */}
          <div className="-mt-10 flex items-end gap-4">
            <span className="relative grid h-20 w-20 shrink-0 place-items-center rounded-2xl bg-white text-2xl font-extrabold tracking-tight text-brand-700 shadow-lift ring-4 ring-[--surface]">
              {loading ? <Bone className="h-8 w-10" /> : initials(schoolName)}
            </span>
            <span className="chip mb-1">School</span>
          </div>
          <h2 id="skl-title" className="mt-3 text-2xl font-bold capitalize tracking-tight text-ink">
            {loading ? <Bone className="h-7 w-56" /> : (schoolName || '—')}
          </h2>
          <p className="mt-1 flex flex-wrap items-center gap-x-1.5 text-sm text-ink-muted">
            <HiOutlineEnvelope className="shrink-0" />
            {loading ? <Bone className="h-3.5 w-44" /> : (
              <>Owned by <span className="break-all font-medium text-ink-soft">{skldata.organiseremail || '—'}</span>{skldata.organisertype && <span className="text-ink-muted"> · {skldata.organisertype}</span>}</>
            )}
          </p>

          {/* summary */}
          <div className="mt-4 grid grid-cols-3 gap-3">
            <StatTile loading={loading} icon={<HiOutlineAcademicCap />} label="Students" value={students} tone="bg-sky-50 text-sky-600" />
            <StatTile loading={loading} icon={<HiOutlineUserGroup />} label="Teachers" value={teachers} tone="bg-amber-50 text-amber-600" />
            <StatTile loading={loading} icon={<HiOutlineSquares2X2 />} label="Grades in use" value={<>{activeGrades}<span className="text-sm font-medium text-ink-muted"> / 12</span></>} tone="bg-emerald-50 text-emerald-600" />
          </div>

          <div className="mt-4">
            {loading ? <Bone className="h-[222px] w-full rounded-2xl" /> : <GradeChart students={perGradeStudents} teachers={perGradeTeachers} />}
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

export default SchoolInformation;
