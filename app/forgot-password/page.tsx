
"use client";

import { useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  EnvelopeIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  ShieldCheckIcon,
  SparklesIcon,
  LockClosedIcon,
} from "@heroicons/react/24/outline";

export default function ForgotPasswordPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError(null);

    if (!email.trim()) {
      setError("Please enter your email address.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/forgot-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to send reset code.");
      }

      setSent(true);

      // Preserve the existing redirect behaviour.
      setTimeout(() => {
        router.push(
          `/reset-password?email=${encodeURIComponent(email.trim())}`
        );
      }, 2000);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] py-3.5 pl-12 pr-4 text-sm text-[#302719] placeholder:text-[#A69B87] outline-none transition-all duration-200 hover:border-[#C7A66C] focus:border-[#9A6426] focus:ring-4 focus:ring-[#9A6426]/10";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#E9D9A9] px-4 py-8 sm:px-6 lg:px-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/25 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-[#B88A4B]/20 blur-3xl" />

      {/* Main content */}
      <div className="relative mx-auto w-full max-w-5xl">

        {/* Main card */}
        <div className="grid overflow-hidden rounded-[2rem] border border-white/60 bg-[#FFFEFB] shadow-[0_25px_80px_rgba(72,52,22,0.16)] lg:grid-cols-[0.9fr_1.1fr]">

          {/* Left brand panel */}
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#302719] p-10 text-white lg:flex xl:p-12">

            {/* Decorative circles */}
            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#D6B77D]/20" />

            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#D6B77D]/20" />

            <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#9A6426]/20 blur-2xl" />

            {/* Brand */}
            <div className="relative z-10">
              <Link href="/" className="inline-flex items-center">
                <Image
                  src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                  alt="KrownBraids"
                  width={190}
                  height={75}
                  className="h-auto w-44 object-contain brightness-0 invert"
                  priority
                />
              </Link>

              <div className="mt-20">

                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#D6B77D]/30 bg-[#D6B77D]/10 px-4 py-2 text-xs font-semibold tracking-wide text-[#E9D9A9]">
                  <ShieldCheckIcon className="h-4 w-4" />
                  ACCOUNT SECURITY
                </div>

                <h1 className="max-w-md text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">
                  Your account.
                  <br />
                  Your security.
                  <br />
                  <span className="text-[#D6B77D]">
                    Always protected.
                  </span>
                </h1>

                <p className="mt-6 max-w-sm text-base leading-7 text-white/65">
                  Forgot your password? No problem. Follow a few simple steps
                  to regain access to your KrownBraids account.
                </p>
              </div>
            </div>

            {/* Security information */}
            <div className="relative z-10 space-y-5">

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                  <LockClosedIcon className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold text-white">
                    Secure password recovery
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-white/55">
                    Follow the verification process to reset your password.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                  <EnvelopeIcon className="h-5 w-5" />
                </div>

                <div>
                  <h3 className="font-semibold text-white">
                    Email verification
                  </h3>

                  <p className="mt-1 text-sm leading-6 text-white/55">
                    Your reset instructions will be sent to your email address.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6 text-xs text-white/40">
                © {new Date().getFullYear()} KrownBraids. All rights reserved.
              </div>
            </div>
          </aside>

          {/* Right content panel */}
          <section className="flex flex-col justify-center px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-16">

            {/* Mobile logo */}
            <div className="mb-10 flex items-center justify-between lg:hidden">
              <Link href="/">
                <Image
                  src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                  alt="KrownBraids"
                  width={150}
                  height={65}
                  className="h-auto w-36 object-contain"
                  priority
                />
              </Link>

              <span className="rounded-full bg-[#F3EBD9] px-3 py-1.5 text-[10px] font-bold tracking-wider text-[#80551F]">
                ACCOUNT SECURITY
              </span>
            </div>

            {sent ? (

              /* Success state */
              <div className="py-4 text-center">

                <div className="mx-auto mb-7 flex h-20 w-20 items-center justify-center rounded-2xl bg-[#EAF4E9]">
                  <CheckCircleIcon className="h-11 w-11 text-green-700" />
                </div>

                <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#EAF4E9] px-3 py-1.5 text-xs font-semibold text-green-800">
                  <CheckCircleIcon className="h-4 w-4" />
                  REQUEST SUBMITTED
                </div>

                <h2 className="text-3xl font-bold tracking-tight text-[#302719]">
                  Check your email.
                </h2>

                <p className="mx-auto mt-4 max-w-sm text-sm leading-7 text-[#81745F]">
                  If an account exists for{" "}
                  <strong className="break-all text-[#493C2B]">
                    {email}
                  </strong>
                  , we&apos;ve sent instructions to help you reset your
                  password.
                </p>

                <div className="mt-7 rounded-xl border border-[#E6DDCA] bg-[#F8F5ED] p-4 text-left">
                  <div className="flex items-start gap-3">
                    <EnvelopeIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#9A6426]" />

                    <div>
                      <p className="text-sm font-semibold text-[#493C2B]">
                        Next step
                      </p>

                      <p className="mt-1 text-xs leading-6 text-[#81745F]">
                        Check your inbox for your password reset code.
                        You will be redirected to the reset page shortly.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#A69B87]">
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-[#9A6426]/20 border-t-[#9A6426]" />
                  Redirecting to password reset...
                </div>

              </div>

            ) : (

              /* Request form */
              <>
                <div className="mb-9">

                  <div className="mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F3EBD9] text-[#9A6426]">
                    <EnvelopeIcon className="h-7 w-7" />
                  </div>

                  <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F4EBD8] px-3 py-1.5 text-xs font-semibold text-[#80551F]">
                    <LockClosedIcon className="h-4 w-4" />
                    ACCOUNT RECOVERY
                  </div>

                  <h2 className="text-3xl font-bold tracking-tight text-[#302719] sm:text-4xl">
                    Forgot your password?
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#81745F]">
                    It happens. Enter the email address associated with your
                    KrownBraids account and we&apos;ll send you a password
                    reset code.
                  </p>
                </div>

                {/* Error message */}
                {error && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                  >
                    <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />

                    <p className="flex-1">{error}</p>

                    <button
                      type="button"
                      onClick={() => setError(null)}
                      aria-label="Dismiss error"
                      className="text-red-400 transition hover:text-red-700"
                    >
                      <XMarkIcon className="h-5 w-5" />
                    </button>
                  </div>
                )}

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-6">

                  <div>
                    <label
                      htmlFor="email"
                      className="mb-2 block text-sm font-semibold text-[#493C2B]"
                    >
                      Email address
                    </label>

                    <div className="relative">
                      <EnvelopeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9A6426]" />

                      <input
                        id="email"
                        type="email"
                        value={email}
                        onChange={(e) => {
                          setEmail(e.target.value);

                          if (error) {
                            setError(null);
                          }
                        }}
                        placeholder="you@example.co.uk"
                        required
                        autoComplete="email"
                        autoFocus
                        className="w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] py-3.5 pl-12 pr-4 text-sm text-[#302719] placeholder:text-[#A69B87] outline-none transition-all duration-200 hover:border-[#C7A66C] focus:border-[#9A6426] focus:ring-4 focus:ring-[#9A6426]/10"
                      />
                    </div>

                    <p className="mt-2 text-xs leading-5 text-[#9A8D77]">
                      Use the email address you registered with.
                    </p>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#9A6426] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#9A6426]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#80521F] hover:shadow-xl hover:shadow-[#9A6426]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                  >
                    {loading ? (
                      <>
                        <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                        Sending reset code...
                      </>
                    ) : (
                      <>
                        Send Reset Code

                        <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                      </>
                    )}
                  </button>

                </form>

                {/* Back to login */}
                <div className="mt-8 border-t border-[#EDE5D5] pt-7 text-center">
                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm font-semibold text-[#80551F] transition hover:text-[#9A6426]"
                  >
                    <ArrowLeftIcon className="h-4 w-4" />
                    Back to sign in
                  </Link>
                </div>

                {/* Security footer */}
                <div className="mt-7 flex items-center justify-center gap-2 text-xs text-[#A69B87]">
                  <ShieldCheckIcon className="h-4 w-4 text-[#9A6426]" />
                  Secure password recovery
                </div>
              </>
            )}

            {/* Mobile footer */}
            <div className="mt-9 text-center text-xs text-[#A69B87] lg:hidden">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}
