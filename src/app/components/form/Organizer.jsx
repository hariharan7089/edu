'use client'
import React, { useState } from "react";
import Link from "next/link";
import { BiLoaderCircle } from "react-icons/bi";
import { HiOutlineBuildingLibrary, HiOutlineUserGroup, HiOutlineShieldCheck, HiArrowRight } from "react-icons/hi2";
import { webName } from "../globalDetails";
import AuthShell, { Field, FormAlert } from "../AuthShell";

const emptyForm = {
  name: "",
  schoolname: "",
  email: "",
  role: "",
  description: "",
};

const Requestform = () => {
  const [formData, setFormData] = useState(emptyForm);
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [oloader, setOloader] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const submitEvent = async (e) => {
    setError('')
    setSuccess('')
    setOloader(true);
    e.preventDefault();
    if (formData.name === '' || formData.schoolname === '' || formData.email === '' || formData.role === '') {
      setError('Please fill in all the required fields.')
      setOloader(false);
      return
    }
    try {
      const response = await fetch("/api/organizerRequest", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });
      const data = await response.json();
      if (response.status === 400) {
        setError(data.message)
        setOloader(false);
        return
      }
      setSuccess("Request submitted! We'll review it and email you once your school is approved.");
      setFormData(emptyForm);
      setOloader(false);
    } catch (error) {
      setError('Something went wrong. Please try again.')
      setOloader(false);
    }
  };

  return (
    <AuthShell
      size="lg"
      panelTitle={<>Bring {webName} to your school</>}
      panelText="Register your school once, then invite your teachers and students. Everything you upload stays private to your school."
      panelItems={[
        { icon: <HiOutlineBuildingLibrary />, title: 'Set up your school', text: 'You become the school admin once we approve the request.' },
        { icon: <HiOutlineUserGroup />, title: 'Add classes & members', text: 'Create grades and add teachers and students. Teachers can invite or remove members.' },
        { icon: <HiOutlineShieldCheck />, title: 'For school leaders only', text: 'Principals, owners and administrators — not individual members.' },
      ]}
      eyebrow="School registration"
      title="Register your school"
      subtitle={<>
        This form is for school admins registering a new school. Already part of a registered school?{" "}
        <Link className="font-semibold text-brand-600 hover:text-brand-700" href={'/new/member/request'}>Request a member account</Link> instead.
      </>}
      below={<>Already have an account? <Link href="/signin" className="font-semibold text-brand-600 hover:text-brand-700">Sign in</Link></>}
    >
      <form onSubmit={submitEvent} className="flex flex-col gap-5" action="">
        <FormAlert type="error">{error}</FormAlert>
        <FormAlert type="success">{success}</FormAlert>

        <div className="grid gap-5 sm:grid-cols-2">
          <Field label="Your name" htmlFor="name">
            <input id="name" name="name" type="text" autoComplete="name" placeholder="Jane Doe" value={formData.name} onChange={handleChange} className="input" />
          </Field>
          <Field label="Email" htmlFor="email">
            <input id="email" name="email" type="email" autoComplete="email" placeholder="jane@school.edu" value={formData.email} onChange={handleChange} className="input" />
          </Field>
          <Field label="School name" htmlFor="schoolname">
            <input id="schoolname" name="schoolname" type="text" placeholder="Greenfield High School" value={formData.schoolname} onChange={handleChange} className="input" />
          </Field>
          <Field label="Your role" htmlFor="role">
            <input id="role" name="role" type="text" placeholder="Principal, owner, administrator…" value={formData.role} onChange={handleChange} className="input" />
          </Field>
        </div>

        <Field label="About you and your school" htmlFor="description" hint="Optional — tell us how you plan to use the platform.">
          <textarea id="description" name="description" placeholder="A few words about your school and what you need…" value={formData.description} onChange={handleChange} className="input min-h-[140px] resize-y" />
        </Field>

        <button type="submit" disabled={oloader} className="btn-primary w-full py-3 text-base">
          {oloader ? <><BiLoaderCircle className="animate-spin" /> Submitting…</> : <>Submit request <HiArrowRight /></>}
        </button>
      </form>
    </AuthShell>
  );
};

export default Requestform;
