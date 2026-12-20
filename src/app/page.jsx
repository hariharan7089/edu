"use client";
import { AnimatePresence, motion } from "framer-motion";
import { useSession } from "next-auth/react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { BiLoaderCircle } from "react-icons/bi";
import Logo from "@/app/components/Logo";
import { webName } from "@/app/components/globalDetails";
import {
  HiOutlineXMark, HiBars3, HiArrowRight, HiOutlineSparkles, HiOutlineSpeakerWave, HiOutlineShieldCheck,
  HiOutlineChartBar, HiOutlineBuildingLibrary, HiOutlineAcademicCap, HiOutlineUserGroup, HiOutlineEnvelope,
  HiCheckCircle, HiPlay, HiOutlineBookOpen, HiOutlineLightBulb, HiOutlinePencil, HiOutlineCloudArrowUp,
  HiOutlineSquares2X2, HiOutlineBeaker, HiOutlineCalculator, HiOutlineGlobeAlt, HiOutlineLanguage,
  HiOutlinePaintBrush, HiOutlineMusicalNote, HiOutlineCpuChip, HiOutlineClock,
} from "react-icons/hi2";

const navLinks = [
  { href: "#home", label: "Home" },
  { href: "#how", label: "How it works" },
  { href: "#features", label: "Features" },
  { href: "#contact", label: "Contact" },
];

const stats = [
  { value: "2,000+", label: "Students learning" },
  { value: "12", label: "Grades supported" },
  { value: "24/7", label: "Access to notes" },
];

const subjects = [
  { icon: HiOutlineCalculator, label: "Mathematics", tone: "bg-sky-50 text-sky-700 ring-sky-100" },
  { icon: HiOutlineBeaker, label: "Science", tone: "bg-emerald-50 text-emerald-700 ring-emerald-100" },
  { icon: HiOutlineGlobeAlt, label: "Geography", tone: "bg-teal-50 text-teal-700 ring-teal-100" },
  { icon: HiOutlineLanguage, label: "Languages", tone: "bg-amber-50 text-amber-700 ring-amber-100" },
  { icon: HiOutlineBookOpen, label: "Literature", tone: "bg-rose-50 text-rose-700 ring-rose-100" },
  { icon: HiOutlineClock, label: "History", tone: "bg-orange-50 text-orange-700 ring-orange-100" },
  { icon: HiOutlineCpuChip, label: "Computer science", tone: "bg-indigo-50 text-indigo-700 ring-indigo-100" },
  { icon: HiOutlinePaintBrush, label: "Art", tone: "bg-fuchsia-50 text-fuchsia-700 ring-fuchsia-100" },
  { icon: HiOutlineMusicalNote, label: "Music", tone: "bg-violet-50 text-violet-700 ring-violet-100" },
];

const steps = [
  { icon: HiOutlineCloudArrowUp, title: "Upload your notes", text: "Teachers add PDFs once. They stay private to your school.", tone: "from-brand-500 to-fuchsia-500" },
  { icon: HiOutlineSquares2X2, title: "Sorted by grade", text: "Every student sees exactly the material for their class.", tone: "from-sky-500 to-indigo-500" },
  { icon: HiOutlineSpeakerWave, title: "Read or listen", text: "Open any page, or let the AI voice read it aloud.", tone: "from-amber-500 to-orange-500" },
];

const lessonLines = [
  "Plants make their own food through a process called photosynthesis.",
  "Sunlight, water and carbon dioxide are turned into glucose and oxygen.",
  "This happens inside chloroplasts, the tiny green parts of a leaf.",
  "The oxygen we breathe is released as a by-product.",
];

const fadeUp = {
  initial: { opacity: 0, y: 24 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: "-80px" },
  transition: { duration: 0.6, ease: "easeOut" },
};

/** A notebook page that "reads itself aloud": lines highlight in turn above an audio bar. */
function LessonPreview() {
  const [active, setActive] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setActive((a) => (a + 1) % lessonLines.length), 2600);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="relative overflow-hidden rounded-[28px] border border-zinc-200/80 bg-white shadow-[0_30px_80px_-20px_rgba(106,67,133,.35)]">
      {/* window bar */}
      <div className="flex items-center gap-3 border-b border-zinc-100 bg-zinc-50/80 px-5 py-3">
        <div className="flex gap-1.5">
          <span className="h-3 w-3 rounded-full bg-rose-300" />
          <span className="h-3 w-3 rounded-full bg-amber-300" />
          <span className="h-3 w-3 rounded-full bg-emerald-300" />
        </div>
        <p className="truncate text-xs font-medium text-ink-muted sm:text-sm">Science · Grade 8 — Chapter 4.pdf</p>
        <span className="ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-50 px-2.5 py-1 text-[11px] font-semibold text-brand-700 ring-1 ring-inset ring-brand-100">
          <span className="relative flex h-2 w-2">
            <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-brand-400 opacity-75" />
            <span className="relative inline-flex h-2 w-2 rounded-full bg-brand-500" />
          </span>
          Reading aloud
        </span>
      </div>

      {/* notebook page */}
      <div
        className="relative px-6 pb-6 pt-7 text-left sm:px-14 sm:pt-9"
      >
        <span aria-hidden className="absolute inset-y-0 left-4 w-px bg-rose-200 sm:left-10" />
        <p className="text-xs font-semibold uppercase tracking-widest text-brand-600">Chapter 4</p>
        <h3 className="mt-1 text-2xl font-extrabold tracking-tight text-ink sm:text-3xl">Photosynthesis</h3>
        <div className="mt-4 flex flex-col">
          {lessonLines.map((line, i) => (
            <p key={i} className="relative border-b border-[#ece7f3] py-1.5 text-[15px] leading-7 text-ink-soft sm:text-base">
              {i === active && (
                <motion.span
                  layoutId="reading-highlight"
                  transition={{ type: "spring", stiffness: 260, damping: 30 }}
                  className="absolute -inset-x-2 inset-y-1 -z-0 rounded-md bg-amber-100/80"
                />
              )}
              <span className={`relative transition-colors duration-300 ${i === active ? "font-medium text-ink" : ""}`}>{line}</span>
            </p>
          ))}
        </div>
      </div>

      {/* audio bar */}
      <div className="flex items-center gap-4 border-t border-zinc-100 bg-white px-5 py-4">
        <span className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-brand-600 text-xl text-white shadow-lg shadow-brand-600/30">
          <HiPlay className="translate-x-px" />
        </span>
        <div aria-hidden className="flex h-8 flex-1 items-center gap-[3px] overflow-hidden">
          {Array.from({ length: 56 }).map((_, i) => (
            <span
              key={i}
              className={`h-full w-[3px] shrink-0 origin-center rounded-full animate-wave ${i < 22 ? "bg-brand-500" : "bg-zinc-200"}`}
              style={{ animationDelay: `${(i % 9) * 0.11}s`, height: `${30 + ((i * 37) % 70)}%` }}
            />
          ))}
        </div>
        <span className="hidden shrink-0 text-xs tabular-nums text-ink-muted sm:block">1:24 / 4:10</span>
        <span className="shrink-0 rounded-lg bg-zinc-100 px-2 py-1 text-xs font-semibold text-ink-soft">1.0×</span>
      </div>
    </div>
  );
}

/** Small floating "school doodle" tile used around the hero. */
function Doodle({ icon: Icon, className, tone, delay = 0 }) {
  return (
    <motion.span
      aria-hidden
      initial={{ opacity: 0, scale: 0.6 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 0.4 + delay, type: "spring" }}
      className={`absolute hidden lg:grid ${className}`}
    >
      <span className={`grid h-14 w-14 animate-float-slow place-items-center rounded-2xl text-2xl shadow-soft ring-1 ring-inset ${tone}`} style={{ animationDelay: `${delay}s` }}>
        <Icon />
      </span>
    </motion.span>
  );
}

function Page() {
  const [scrolled, setScrolled] = useState(false);
  const [homemenu, setHomemenu] = useState(false);
  const [cloader, setCloader] = useState(false);
  const [contactMessage, setContactMessage] = useState("");
  const { data: session } = useSession();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY >= 20);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const contactEvent = (e) => {
    e.preventDefault();
    setCloader(true);
    const form = e.target;
    const formdata = new FormData(form);
    fetch("/api/contact", {
      method: "POST",
      body: formdata,
    })
      .then((data) => {
        if (data.ok) {
          form.reset();
          setContactMessage("Thanks! Your message has been sent.");
          setTimeout(() => setContactMessage(""), 4000);
        }
      })
      .finally(() => setCloader(false));
  };

  return (
    <div className="min-h-screen overflow-x-hidden bg-white text-ink">
      {/* ───────── Navbar ───────── */}
      <header className="fixed inset-x-0 top-0 z-30 px-4 pt-4">
        <nav
          className={`mx-auto flex max-w-6xl items-center justify-between rounded-2xl px-4 py-3 transition-all duration-300 ${
            scrolled ? "border border-zinc-200/70 bg-white/80 shadow-soft backdrop-blur-xl" : "border border-transparent bg-transparent"
          }`}
        >
          <Link href="#home" className="flex items-center gap-2">
            <Logo size={36} />
          </Link>

          <div className="hidden items-center gap-1 md:flex">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="rounded-lg px-4 py-2 text-sm font-medium text-ink-soft transition hover:bg-zinc-100 hover:text-ink">
                {l.label}
              </Link>
            ))}
          </div>

          <div className="flex items-center gap-2">
            {session ? (
              <Link href={"/dashboard"} className="btn-primary">
                Dashboard <HiArrowRight />
              </Link>
            ) : (
              <>
                <Link href={"/signin"} className="btn-ghost hidden sm:inline-flex">Sign in</Link>
                <Link href={"/new/member/request"} className="btn-primary">Get started</Link>
              </>
            )}
            <button
              aria-label={homemenu ? "Close menu" : "Open menu"}
              onClick={() => setHomemenu(!homemenu)}
              className="grid h-10 w-10 place-items-center rounded-xl border border-zinc-200 bg-white text-xl md:hidden"
            >
              {homemenu ? <HiOutlineXMark /> : <HiBars3 />}
            </button>
          </div>
        </nav>

        <AnimatePresence>
          {homemenu && (
            <motion.div
              initial={{ opacity: 0, y: -8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -8 }}
              transition={{ duration: 0.2 }}
              className="card mx-auto mt-2 flex max-w-6xl flex-col gap-1 p-2 md:hidden"
            >
              {navLinks.map((l) => (
                <Link key={l.href} onClick={() => setHomemenu(false)} href={l.href} className="rounded-xl px-4 py-3 text-sm font-medium text-ink-soft hover:bg-zinc-100 hover:text-ink">
                  {l.label}
                </Link>
              ))}
              {!session && (
                <Link onClick={() => setHomemenu(false)} href="/signin" className="rounded-xl px-4 py-3 text-sm font-semibold text-brand-700 hover:bg-brand-50">
                  Sign in
                </Link>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </header>

      {/* ───────── Hero (single centered column) ───────── */}
      <section id="home" className="relative isolate px-4 pb-16 pt-32 md:pt-40">
        <div aria-hidden className="pointer-events-none absolute inset-0 -z-10 overflow-hidden">
          <div className="absolute -top-48 left-1/2 h-[640px] w-[1000px] -translate-x-1/2 rounded-full bg-gradient-to-br from-brand-200 via-fuchsia-100 to-amber-100 opacity-70 blur-3xl" />
          {/* dotted notebook paper */}
          <div className="absolute inset-0 bg-[radial-gradient(#6a438522_1px,transparent_1px)] bg-[size:22px_22px] [mask-image:radial-gradient(ellipse_70%_55%_at_50%_10%,#000_55%,transparent_100%)]" />
        </div>

        <div className="relative mx-auto max-w-5xl">
          <Doodle icon={HiOutlineBookOpen} className="-left-4 top-6" tone="bg-white text-brand-600 ring-brand-100" />
          <Doodle icon={HiOutlineLightBulb} className="-right-2 top-0" tone="bg-amber-50 text-amber-600 ring-amber-100" delay={0.3} />
          <Doodle icon={HiOutlinePencil} className="left-16 top-56" tone="bg-sky-50 text-sky-600 ring-sky-100" delay={0.6} />
          <Doodle icon={HiOutlineAcademicCap} className="right-20 top-52" tone="bg-emerald-50 text-emerald-600 ring-emerald-100" delay={0.9} />

          <motion.div initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="mx-auto flex max-w-3xl flex-col items-center gap-6 text-center">
            <span className="chip">
              <HiOutlineSparkles className="text-sm" /> AI voice notes for every PDF
            </span>
            <h1 className="text-4xl font-extrabold leading-[1.05] tracking-tight text-ink sm:text-6xl lg:text-7xl">
              Learning that{" "}
              <span className="relative inline-block whitespace-nowrap">
                <span className="bg-gradient-to-r from-brand-600 via-fuchsia-500 to-amber-500 bg-clip-text text-transparent">speaks</span>
                <svg aria-hidden viewBox="0 0 220 18" preserveAspectRatio="none" className="absolute -bottom-2 left-0 h-3 w-full sm:-bottom-3 sm:h-4">
                  <motion.path
                    d="M3 13 C 50 3, 110 3, 217 10"
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="5"
                    strokeLinecap="round"
                    initial={{ pathLength: 0 }}
                    animate={{ pathLength: 1 }}
                    transition={{ delay: 0.6, duration: 0.8, ease: "easeInOut" }}
                  />
                </svg>
              </span>{" "}
              to every student.
            </h1>
            <p className="max-w-2xl text-lg leading-relaxed text-ink-soft sm:text-xl">
              {webName} gives schools a private library for their study material, with notes read aloud by AI, so every student can learn anywhere, at their own pace.
            </p>
            <div className="flex flex-wrap items-center justify-center gap-3">
              <Link href={"/new/member/request"} className="btn-primary px-6 py-3 text-base">
                Start learning <HiArrowRight />
              </Link>
              <Link href={"/signin"} className="btn-secondary px-6 py-3 text-base">
                I already have an account
              </Link>
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 40, scale: 0.97 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.2, ease: "easeOut" }}
            className="relative mx-auto mt-14 max-w-3xl"
          >
            <LessonPreview />
            <div className="card absolute -left-52 top-[38%] hidden items-center gap-3 px-4 py-3 xl:flex">
              <span className="grid h-10 w-10 place-items-center rounded-xl bg-emerald-50 text-xl text-emerald-600">
                <HiCheckCircle />
              </span>
              <div className="text-left">
                <p className="text-sm font-semibold">Chapter 3 complete</p>
                <p className="text-xs text-ink-muted">Nice work, keep going!</p>
              </div>
            </div>
            <div className="card absolute -right-3 -top-5 hidden items-center gap-2 px-3 py-2 sm:flex md:-right-8">
              <HiOutlineShieldCheck className="text-lg text-brand-600" />
              <p className="text-xs font-semibold">Only your school can see this</p>
            </div>
          </motion.div>

          <dl className="mx-auto mt-16 grid max-w-2xl grid-cols-3 gap-4 text-center">
            {stats.map((s) => (
              <div key={s.label}>
                <dt className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">{s.value}</dt>
                <dd className="mt-1 text-xs text-ink-muted sm:text-sm">{s.label}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      {/* ───────── Subjects marquee ───────── */}
      <section aria-label="Subjects" className="border-y border-zinc-100 bg-zinc-50/60 py-6">
        <div className="relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
          <div className="flex w-max animate-marquee gap-3 hover:[animation-play-state:paused]">
            {[...subjects, ...subjects].map((s, i) => (
              <span key={i} aria-hidden={i >= subjects.length} className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-semibold ring-1 ring-inset ${s.tone}`}>
                <s.icon className="text-base" /> {s.label}
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ───────── How it works ───────── */}
      <section id="how" className="px-4 py-24">
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">How it works</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">From the classroom to every student, in three steps</h2>
            <p className="mt-4 text-lg text-ink-soft">No new habits to learn. Teachers share what they already use, and students pick it up wherever they are.</p>
          </motion.div>

          <ol className="relative mt-14 grid gap-6 md:grid-cols-3">
            <span aria-hidden className="absolute left-[16%] right-[16%] top-8 hidden border-t-2 border-dashed border-zinc-200 md:block" />
            {steps.map((s, i) => (
              <motion.li key={s.title} {...fadeUp} transition={{ ...fadeUp.transition, delay: i * 0.12 }} className="relative flex flex-col items-center text-center">
                <span className={`relative grid h-16 w-16 place-items-center rounded-2xl bg-gradient-to-br text-3xl text-white shadow-lg ${s.tone}`}>
                  <s.icon />
                  <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-white text-xs font-bold text-ink shadow ring-1 ring-zinc-200">{i + 1}</span>
                </span>
                <h3 className="mt-5 text-lg font-bold">{s.title}</h3>
                <p className="mt-2 max-w-xs text-ink-soft">{s.text}</p>
              </motion.li>
            ))}
          </ol>
        </div>
      </section>

      {/* ───────── Features (bento) ───────── */}
      <section id="features" className="px-4 pb-24">
        <div className="mx-auto max-w-6xl">
          <motion.div {...fadeUp} className="mx-auto max-w-2xl text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">Features</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">The right tools for every role</h2>
          </motion.div>

          <div className="mt-12 grid auto-rows-[minmax(200px,auto)] grid-cols-1 gap-4 md:grid-cols-6">
            <motion.article {...fadeUp} className="group card relative overflow-hidden p-8 md:col-span-4">
              <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full bg-brand-100 opacity-60 blur-2xl transition group-hover:opacity-100" />
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-brand-600 text-2xl text-white">
                <HiOutlineBuildingLibrary />
              </span>
              <h3 className="relative mt-6 text-xl font-bold">School admins</h3>
              <p className="relative mt-2 max-w-lg text-ink-soft">
                Principals and owners set up the school, add teachers and students, and decide what everyone can see.
              </p>
            </motion.article>
            <motion.article {...fadeUp} className="card p-8 md:col-span-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-amber-100 text-2xl text-amber-700">
                <HiOutlineUserGroup />
              </span>
              <h3 className="mt-6 text-xl font-bold">Teachers</h3>
              <p className="mt-2 text-ink-soft">Upload materials for each grade and manage the members of their class.</p>
            </motion.article>
            <motion.article {...fadeUp} className="card p-8 md:col-span-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-sky-100 text-2xl text-sky-700">
                <HiOutlineAcademicCap />
              </span>
              <h3 className="mt-6 text-xl font-bold">Students</h3>
              <p className="mt-2 text-ink-soft">Open their class library from any device and revise at their own pace.</p>
            </motion.article>
            <motion.article {...fadeUp} className="relative overflow-hidden rounded-2xl bg-ink p-8 text-white md:col-span-2">
              <div className="absolute -bottom-20 -right-10 h-56 w-56 rounded-full bg-brand-500 opacity-40 blur-3xl" />
              <span className="relative grid h-12 w-12 place-items-center rounded-2xl bg-white/10 text-2xl">
                <HiOutlineSpeakerWave />
              </span>
              <h3 className="relative mt-6 text-xl font-bold">AI voice notes</h3>
              <p className="relative mt-2 text-zinc-300">Any PDF can be read aloud, perfect for revision on the go.</p>
            </motion.article>
            <motion.article {...fadeUp} className="card p-8 md:col-span-2">
              <span className="grid h-12 w-12 place-items-center rounded-2xl bg-emerald-100 text-2xl text-emerald-700">
                <HiOutlineChartBar />
              </span>
              <h3 className="mt-6 text-xl font-bold">Grade-wise library</h3>
              <p className="mt-2 text-ink-soft">Material is organised by school and grade, so everyone sees exactly what they need.</p>
            </motion.article>
          </div>
        </div>
      </section>

      {/* ───────── CTA band ───────── */}
      <section className="px-4 pb-24">
        <motion.div {...fadeUp} className="relative mx-auto max-w-6xl overflow-hidden rounded-4xl bg-gradient-to-br from-brand-700 via-brand-600 to-fuchsia-600 px-8 py-16 text-center text-white md:px-16">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(255,255,255,.18),transparent_40%),radial-gradient(circle_at_80%_80%,rgba(255,255,255,.12),transparent_40%)]" />
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(#ffffff22_1px,transparent_1px)] bg-[size:22px_22px]" />
          <h2 className="relative text-3xl font-bold tracking-tight sm:text-4xl">Bring {webName} to your school</h2>
          <p className="relative mx-auto mt-4 max-w-2xl text-brand-100">
            Register your school once, invite your teachers and students, and give everyone a calmer way to study.
          </p>
          <div className="relative mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/new/organizer/request" className="inline-flex items-center gap-2 rounded-xl bg-white px-6 py-3 font-semibold text-brand-700 transition hover:bg-brand-50">
              Register your school <HiArrowRight />
            </Link>
            <Link href="#contact" className="inline-flex items-center gap-2 rounded-xl border border-white/30 px-6 py-3 font-semibold text-white transition hover:bg-white/10">
              Talk to us
            </Link>
          </div>
        </motion.div>
      </section>

      {/* ───────── Contact (single column) ───────── */}
      <section id="contact" className="px-4 pb-24">
        <div className="mx-auto max-w-2xl">
          <motion.div {...fadeUp} className="text-center">
            <p className="text-sm font-semibold uppercase tracking-widest text-brand-600">Contact</p>
            <h2 className="mt-3 text-3xl font-bold tracking-tight sm:text-4xl">We&apos;d love to hear from you</h2>
            <p className="mt-4 text-ink-soft">Questions about onboarding your school or features? Send us a message.</p>
            <p className="mt-3 inline-flex items-center gap-2 text-sm text-ink-muted">
              <HiOutlineEnvelope className="text-base text-brand-600" /> Replies within one business day
            </p>
          </motion.div>

          <motion.form {...fadeUp} onSubmit={contactEvent} className="card mt-10 flex flex-col gap-4 p-6 md:p-8">
            <div className="grid gap-4 sm:grid-cols-2">
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Name
                <input className="input" name="name" id="name" type="text" placeholder="Jane Doe" required />
              </label>
              <label className="flex flex-col gap-1.5 text-sm font-medium">
                Email
                <input className="input" name="email" id="email" type="email" placeholder="jane@school.edu" required />
              </label>
            </div>
            <label className="flex flex-col gap-1.5 text-sm font-medium">
              Message
              <textarea className="input min-h-[140px] resize-y" name="message" id="message" placeholder="How can we help?" required></textarea>
            </label>
            <div className="flex flex-wrap items-center justify-between gap-3">
              <AnimatePresence mode="wait">
                {contactMessage ? (
                  <motion.p key="msg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="flex items-center gap-2 text-sm font-medium text-emerald-600">
                    <HiCheckCircle /> {contactMessage}
                  </motion.p>
                ) : (
                  <span />
                )}
              </AnimatePresence>
              <button className="btn-primary px-6 py-3" type="submit" disabled={cloader}>
                {cloader ? <><BiLoaderCircle className="animate-spin" /> Sending…</> : <>Send message <HiArrowRight /></>}
              </button>
            </div>
          </motion.form>
        </div>
      </section>

      {/* ───────── Footer ───────── */}
      <footer className="border-t border-zinc-200 px-4 py-10">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 sm:flex-row">
          <Logo size={28} />
          <div className="flex flex-wrap justify-center gap-6 text-sm text-ink-muted">
            {navLinks.map((l) => (
              <Link key={l.href} href={l.href} className="hover:text-ink">{l.label}</Link>
            ))}
          </div>
          <p className="text-sm text-ink-muted">&copy; {new Date().getFullYear()} {webName}. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
}

export default Page;
