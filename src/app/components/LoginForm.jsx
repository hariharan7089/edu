"use client";
import React, { useState } from "react";
import { signIn, useSession } from "next-auth/react";
import Image from "next/image";
import Link from "next/link";
import LoaderPage from "./loader/LoadingPage";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import Logo from "@/app/components/Logo";
import { webName } from "@/app/components/globalDetails";
import { HiArrowLeft, HiArrowRight, HiOutlineEye, HiOutlineEyeSlash, HiOutlineSpeakerWave, HiOutlineShieldCheck, HiOutlineSparkles } from "react-icons/hi2";

function LoginForm() {
  const [loading, setLoading] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [exist, setexist] = useState(false);
  const router = useRouter();
  const { data: session } = useSession();

  const handleExist = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const resUserExists = await fetch("/api/userExists", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      const { user } = await resUserExists.json();
      if (user) {
        setexist(true);
        setError("");
      } else {
        setError("We couldn't find an account with that email.");
      }
    } catch (error) {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });
      if (res.error) {
        setError("Incorrect password. Please try again.");
        setLoading(false);
        return;
      }
      setLoading(false);
      if (session?.user?.role === "admin" || session?.user?.role === "superadmin") {
        router.replace("/dashboard");
        return;
      }
      router.replace("/dashboard/library");
    } catch (error) {
      setLoading(false);
    }
  };

  const backToEmail = () => {
    setexist(false);
    setPassword("");
    setError("");
  };

  return (
    <>
      {loading ? <LoaderPage /> : ""}
      <div className="grid min-h-screen bg-white lg:grid-cols-2">
        {/* ───────── Brand panel ───────── */}
        <aside className="relative hidden overflow-hidden bg-gradient-to-br from-brand-800 via-brand-600 to-fuchsia-600 p-12 text-white lg:flex lg:flex-col lg:justify-between">
          <div aria-hidden className="absolute inset-0 bg-[radial-gradient(circle_at_15%_20%,rgba(255,255,255,.18),transparent_40%),radial-gradient(circle_at_85%_85%,rgba(255,255,255,.12),transparent_45%)]" />
          <div aria-hidden className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff10_1px,transparent_1px),linear-gradient(to_bottom,#ffffff10_1px,transparent_1px)] bg-[size:40px_40px] [mask-image:radial-gradient(ellipse_at_center,#000_30%,transparent_75%)]" />

          <Link href="/" className="relative flex items-center gap-2">
            <Logo size={40} tone="light" />
          </Link>

          <div className="relative">
            <Image src={"/loginlogo.svg"} height={360} width={360} className="mx-auto mb-10 h-auto w-[60%] max-w-sm animate-float drop-shadow-2xl" alt="" />
            <h2 className="text-4xl font-bold leading-tight tracking-tight">Your school&apos;s library,<br />now with a voice.</h2>
            <p className="mt-4 max-w-md text-brand-100">Sign in to read, listen and share study material with your class.</p>
            <div className="mt-8 flex flex-wrap gap-3">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm ring-1 ring-white/20 backdrop-blur">
                <HiOutlineSpeakerWave /> AI voice notes
              </span>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1.5 text-sm ring-1 ring-white/20 backdrop-blur">
                <HiOutlineShieldCheck /> School-only access
              </span>
            </div>
          </div>

          <p className="relative text-sm text-brand-200">&copy; {new Date().getFullYear()} {webName}</p>
        </aside>

        {/* ───────── Form ───────── */}
        <main className="relative flex items-center justify-center px-6 py-12">
          <div aria-hidden className="pointer-events-none absolute inset-x-0 top-0 h-72 bg-gradient-to-b from-brand-50 to-transparent lg:hidden" />
          <div className="relative w-full max-w-sm">
            <Link href="/" className="mb-10 flex items-center gap-2 lg:hidden">
              <Logo size={40} />
            </Link>

            <span className="chip">
              <HiOutlineSparkles /> Welcome back
            </span>
            <h1 className="mt-4 text-3xl font-bold tracking-tight text-ink">
              {session?.user ? "Redirecting…" : exist ? "Enter your password" : `Sign in to ${webName}`}
            </h1>
            <p className="mt-2 text-sm text-ink-muted">
              {exist ? (
                <>
                  Signing in as <span className="font-semibold text-ink">{email}</span>
                </>
              ) : (
                "Use the email your school registered for you."
              )}
            </p>

            {/* step indicator */}
            <div className="mt-6 flex gap-2" aria-hidden>
              <span className="h-1 flex-1 rounded-full bg-brand-600" />
              <span className={`h-1 flex-1 rounded-full transition-colors duration-300 ${exist ? "bg-brand-600" : "bg-zinc-200"}`} />
            </div>

            <form onSubmit={exist ? handleSubmit : handleExist} className="mt-8 flex flex-col gap-5" action="" method="post">
              <AnimatePresence mode="wait" initial={false}>
                {!exist ? (
                  <motion.label
                    key="email"
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -12 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-1.5 text-sm font-medium text-ink"
                  >
                    Email address
                    <input
                      autoFocus
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="input"
                      type="email"
                      autoComplete="email"
                      placeholder="you@school.edu"
                    />
                  </motion.label>
                ) : (
                  <motion.div
                    key="password"
                    initial={{ opacity: 0, x: 12 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 12 }}
                    transition={{ duration: 0.2 }}
                    className="flex flex-col gap-1.5"
                  >
                    <div className="flex items-center justify-between text-sm font-medium text-ink">
                      <label htmlFor="password">Password</label>
                      <Link href="/forgotpassword/reset" className="text-xs font-semibold text-brand-600 hover:text-brand-700">
                        Forgot password?
                      </Link>
                    </div>
                    <div className="relative">
                      <input
                        id="password"
                        autoFocus
                        required
                        onChange={(e) => setPassword(e.target.value)}
                        className="input pr-11"
                        type={showPassword ? "text" : "password"}
                        autoComplete="current-password"
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute inset-y-0 right-0 grid w-11 place-items-center text-lg text-ink-muted hover:text-ink"
                      >
                        {showPassword ? <HiOutlineEyeSlash /> : <HiOutlineEye />}
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {error && (
                <p role="alert" className="rounded-xl border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-600">
                  {error}
                </p>
              )}

              <button className="btn-primary w-full py-3 text-base" type="submit">
                {exist ? "Sign in" : "Continue"} <HiArrowRight />
              </button>

              {exist && (
                <button type="button" onClick={backToEmail} className="btn-ghost justify-center">
                  <HiArrowLeft /> Use a different email
                </button>
              )}
            </form>

            <div className="mt-10 flex flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t border-zinc-200 pt-6 text-sm text-ink-muted">
              <p>
                No account?{" "}
                <Link href="/new/member/request" className="whitespace-nowrap font-semibold text-brand-600 hover:text-brand-700">
                  Request access
                </Link>
              </p>
              {!exist && (
                <Link href="/forgotpassword/reset" className="whitespace-nowrap font-semibold text-brand-600 hover:text-brand-700">
                  Reset password
                </Link>
              )}
            </div>
          </div>
        </main>
      </div>
    </>
  );
}

export default LoginForm;
