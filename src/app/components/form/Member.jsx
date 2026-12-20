"use client";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { BiLoaderCircle } from "react-icons/bi";
import { AnimatePresence, motion } from "framer-motion";
import { HiOutlineAcademicCap, HiOutlineBookOpen, HiOutlineSpeakerWave, HiArrowRight, HiOutlineMagnifyingGlass, HiCheck } from "react-icons/hi2";
import { webName } from "../globalDetails";
import AuthShell, { Field, FormAlert } from "../AuthShell";
import { grades, roles } from "./data";

const emptyForm = {
  userName: "",
  email: "",
  schoolName: "",
  role: "",
  grade: "",
  comment: "",
};

const Requestform = () => {
  const [schoolname, setSchoolname] = useState([]);
  const [isSchoolOpen, setIsSchoolOpen] = useState(false);
  const [isNotValid, setIsNotValid] = useState(false);
  const [data, setData] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [mloader, setMloader] = useState(false);

  useEffect(() => {
    fetch("/api/schoolList", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
    })
      .then((response) => response.json())
      .then((list) => setSchoolname(Array.isArray(list) ? list : []))
      .catch(() => setSchoolname([]));
  }, []);

  const matches = schoolname.filter((s) =>
    data.schoolName === "" ? true : s.schoolname.toLowerCase().trim().includes(data.schoolName.toLowerCase().trim())
  );

  // A school name is valid only if it matches a registered school
  const validateSchool = (value) => {
    const exists = schoolname.some((s) => s.schoolname.toLowerCase() === value.toLowerCase().trim());
    setIsNotValid(!(exists || value === ""));
  };

  const pickSchool = (value) => {
    setData({ ...data, schoolName: value });
    setIsNotValid(false);
    setIsSchoolOpen(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMloader(true);
    setError('')
    setSuccess('')
    if (data.userName == '' || data.email == '' || data.role == '' || data.grade == '' || data.schoolName == '') {
      setError('Please fill in all the required fields.')
      setMloader(false);
      return
    }
    if (isNotValid) {
      setError('Please choose your school from the list of registered schools.')
      setMloader(false);
      return
    }
    try {
      const response = await fetch('/api/memberRequest', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data),
      });
      const res = await response.json();
      if (response.status === 400) {
        setError(res.message);
        setMloader(false);
        return
      }
      setSuccess("Request submitted! Your school admin will review it, and you'll get an email once it's approved.")
      setMloader(false);
      setData(emptyForm);
    } catch (error) {
      setError('Something went wrong. Please try again.')
      setMloader(false);
    }
  };

  return (
    <AuthShell
      size="lg"
      panelTitle={<>Join your school on {webName}</>}
      panelText="Ask for a member account at a school that's already registered. Your school admin approves each request."
      panelItems={[
        { icon: <HiOutlineBookOpen />, title: 'Your class library', text: 'Read the PDFs your school shares for your grade.' },
        { icon: <HiOutlineSpeakerWave />, title: 'Notes read aloud', text: 'Let the AI voice read any page to you.' },
        { icon: <HiOutlineAcademicCap />, title: 'Students & teachers', text: 'Teachers get extra tools to manage their class.' },
      ]}
      eyebrow="Member request"
      title="Request a member account"
      subtitle={<>
        For teachers and students of a registered school. Running a school that isn&apos;t on {webName} yet?{" "}
        <Link className="font-semibold text-brand-600 hover:text-brand-700" href={"/new/organizer/request"}>Register your school</Link> instead.
      </>}
      below={<>Already have an account? <Link href="/signin" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link></>}
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-5" action="">
        <FormAlert type="error">{error}</FormAlert>
        <FormAlert type="success">{success}</FormAlert>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" htmlFor="userName">
            <input id="userName" type="text" autoComplete="name" placeholder="Alex Kumar" value={data.userName} onChange={e => setData({ ...data, userName: e.target.value })} className="input" />
          </Field>
          <Field label="Email" htmlFor="email">
            <input id="email" type="email" autoComplete="email" placeholder="alex@school.edu" value={data.email} onChange={e => setData({ ...data, email: e.target.value })} className="input" />
          </Field>

          <Field label="School" htmlFor="schoolName" className="sm:col-span-2" error={isNotValid ? 'Choose a school from the list — only registered schools can accept members.' : ''}>
            <div className="relative">
              <HiOutlineMagnifyingGlass className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-ink-muted" />
              <input
                id="schoolName"
                autoComplete="off"
                role="combobox"
                aria-expanded={isSchoolOpen}
                aria-controls="school-options"
                className={`input pl-10 capitalize placeholder:normal-case ${isNotValid ? 'border-red-300 focus:border-red-400 focus:ring-red-100' : ''}`}
                placeholder="Start typing your school's name"
                value={data.schoolName}
                onFocus={() => setIsSchoolOpen(true)}
                onChange={(e) => { setData({ ...data, schoolName: e.target.value }); setIsSchoolOpen(true) }}
                onBlur={(e) => { setIsSchoolOpen(false); validateSchool(e.target.value) }}
              />
              <AnimatePresence>
                {isSchoolOpen && (
                  <motion.ul
                    id="school-options"
                    role="listbox"
                    initial={{ opacity: 0, y: 4 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 4 }} transition={{ duration: .15 }}
                    className="card absolute z-40 mt-2 max-h-64 w-full overflow-auto p-1.5"
                  >
                    {matches.length === 0 && (
                      <li className="px-3 py-2.5 text-sm text-ink-muted">{schoolname.length === 0 ? 'No schools are registered yet.' : 'No school matches that name.'}</li>
                    )}
                    {matches.map((option) => (
                      <li
                        key={option.schoolname}
                        role="option"
                        aria-selected={data.schoolName === option.schoolname}
                        // mousedown fires before the input's blur, so the pick isn't lost
                        onMouseDown={(e) => { e.preventDefault(); pickSchool(option.schoolname) }}
                        className="flex cursor-pointer items-center justify-between rounded-lg px-3 py-2 text-sm capitalize text-ink-soft hover:bg-zinc-100 hover:text-ink"
                      >
                        {option.schoolname}
                        {data.schoolName === option.schoolname && <HiCheck className="text-brand-600" />}
                      </li>
                    ))}
                  </motion.ul>
                )}
              </AnimatePresence>
            </div>
          </Field>

          <Field label="I am a" htmlFor="role">
            <select id="role" value={data.role} onChange={e => setData({ ...data, role: e.target.value })} className={`input ${data.role ? 'capitalize' : 'text-zinc-400'}`}>
              <option value="" disabled>Select your role</option>
              {roles.map((r) => <option key={r} value={r} className="text-ink">{r}</option>)}
            </select>
          </Field>
          <Field label="Grade" htmlFor="grade">
            <select id="grade" value={data.grade} onChange={e => setData({ ...data, grade: e.target.value })} className={`input ${data.grade ? '' : 'text-zinc-400'}`}>
              <option value="" disabled>Select your grade</option>
              {grades.map((g) => <option key={g} value={g} className="text-ink">Grade {g}</option>)}
            </select>
          </Field>
        </div>

        <Field label="About you" htmlFor="comment" hint="Optional — anything that helps your admin recognise you.">
          <textarea id="comment" placeholder="e.g. Class 8B, roll number 14" value={data.comment} onChange={e => setData({ ...data, comment: e.target.value })} className="input min-h-[120px] resize-y" />
        </Field>

        <button type="submit" disabled={mloader} className="btn-primary w-full py-3 text-base">
          {mloader ? <><BiLoaderCircle className="animate-spin" /> Submitting…</> : <>Submit request <HiArrowRight /></>}
        </button>
      </form>
    </AuthShell>
  );
};

export default Requestform;
