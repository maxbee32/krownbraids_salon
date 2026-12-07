
"use client";

import { useState, useEffect, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  EnvelopeIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  SparklesIcon,
  CalendarDaysIcon,
  UsersIcon,
  BuildingStorefrontIcon,
  ExclamationCircleIcon,
  CheckCircleIcon,
} from "@heroicons/react/24/outline";

export default function LoginPage() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (token) {
      router.replace("/dashboard");
    }
  }, [router]);

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email address and password.");
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/login", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: email.trim(),
          password,
          rememberMe,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("adminToken", data.token);
        localStorage.setItem("adminData", JSON.stringify(data.user));

        router.push("/dashboard");
      } else if (data.requiresVerification) {
        localStorage.setItem("verifyEmail", email.trim());

        if (data.token) {
          localStorage.setItem("adminToken", data.token);
        }

        router.push("/verify");
      } else {
        setError(data.message || "Invalid email address or password.");
      }
    } catch (err) {
      console.error("Login error:", err);

      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const inputClass =
    "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] py-3.5 pl-12 pr-4 text-sm text-[#302719] placeholder:text-[#A69B87] outline-none transition-all duration-200 hover:border-[#C7A66C] focus:border-[#9A6426] focus:ring-4 focus:ring-[#9A6426]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#493C2B]";

  const iconClass =
    "pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9A6426]";

  return (
    <main className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#E9D9A9] px-4 py-8 sm:px-6 lg:px-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/25 blur-3xl" />

      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-[#B88A4B]/20 blur-3xl" />

      {/* Main layout */}
      <div className="relative mx-auto grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/60 bg-[#FFFEFB] shadow-[0_25px_80px_rgba(72,52,22,0.16)] lg:grid-cols-[0.9fr_1.1fr]">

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
                <BuildingStorefrontIcon className="h-4 w-4" />
                YOUR SALON MANAGEMENT PLATFORM
              </div>

              <h1 className="max-w-md text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">
                Welcome back
                <br />
                to your
                <br />
                <span className="text-[#D6B77D]">
                  business space.
                </span>
              </h1>

              <p className="mt-6 max-w-sm text-base leading-7 text-white/65">
                Your salon operations, appointments and business activities
                are ready when you are.
              </p>
            </div>
          </div>

          {/* Features */}
          <div className="relative z-10 space-y-5">

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                <CalendarDaysIcon className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Appointment management
                </h3>

                <p className="mt-1 text-sm leading-6 text-white/55">
                  Keep track of bookings and your salon schedule.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                <UsersIcon className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Client management
                </h3>

                <p className="mt-1 text-sm leading-6 text-white/55">
                  Keep your customer information organised.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-4">
              <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                <BuildingStorefrontIcon className="h-5 w-5" />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Salon operations
                </h3>

                <p className="mt-1 text-sm leading-6 text-white/55">
                  Manage your salon activities from one place.
                </p>
              </div>
            </div>

            <div className="border-t border-white/10 pt-6 text-xs text-white/40">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </div>
          </div>
        </aside>

        {/* Right login panel */}
        <section className="px-6 py-10 sm:px-10 sm:py-12 lg:px-12 lg:py-16">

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
              SALON PLATFORM
            </span>
          </div>

          {/* Heading */}
          <div className="mb-9">

            <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F4EBD8] px-3 py-1.5 text-xs font-semibold text-[#80551F]">
              <BuildingStorefrontIcon className="h-4 w-4" />
              YOUR BUSINESS AWAITS
            </div>

            <h2 className="text-3xl font-bold tracking-tight text-[#302719] sm:text-4xl">
              Welcome back.
            </h2>

            <p className="mt-3 text-sm leading-6 text-[#81745F]">
              Sign in to your KrownBraids account to continue managing
              your salon.
            </p>
          </div>

          {/* Error feedback */}
          {error && (
            <div
              role="alert"
              className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
            >
              <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />

              <p>{error}</p>
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-6">

            {/* Email */}
            <div>
              <label htmlFor="email" className={labelClass}>
                Email address
              </label>

              <div className="relative">
                <EnvelopeIcon className={iconClass} />

                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="you@example.co.uk"
                  required
                  autoComplete="email"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="mb-2 flex items-center justify-between">
                <label htmlFor="password" className={labelClass + " mb-0"}>
                  Password
                </label>

                <button
                  type="button"
                  onClick={() => router.push("/forgot-password")}
                  className="text-xs font-semibold text-[#80551F] transition hover:text-[#9A6426]"
                >
                  Forgot password?
                </button>
              </div>

              <div className="relative">
                <KeyIcon className={iconClass} />

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    if (error) setError("");
                  }}
                  placeholder="Enter your password"
                  required
                  autoComplete="current-password"
                  className={`${inputClass} pr-12`}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  aria-label={
                    showPassword ? "Hide password" : "Show password"
                  }
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A8D77] transition hover:text-[#80551F]"
                >
                  {showPassword ? (
                    <EyeSlashIcon className="h-5 w-5" />
                  ) : (
                    <EyeIcon className="h-5 w-5" />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center justify-between">

              <label className="flex cursor-pointer items-center gap-3">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 cursor-pointer rounded border-[#D8C58F] accent-[#9A6426]"
                />

                <span className="text-sm text-[#766A57]">
                  Remember me
                </span>
              </label>

              <div className="flex items-center gap-1.5 text-xs text-[#9A8D77]">
                <ShieldCheckIcon className="h-4 w-4 text-[#9A6426]" />
                Secure sign in
              </div>
            </div>

            {/* Submit button */}
            <button
              type="submit"
              disabled={loading}
              className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#9A6426] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#9A6426]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#80521F] hover:shadow-xl hover:shadow-[#9A6426]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {loading ? (
                <>
                  <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In to Your Account

                  <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                </>
              )}
            </button>

          </form>

          {/* Registration link */}
          <div className="mt-8 border-t border-[#EDE5D5] pt-7 text-center">
            <p className="text-sm text-[#81745F]">
              Don&apos;t have a KrownBraids account?
            </p>

            <Link
              href="/signup"
              className="mt-2 inline-flex items-center gap-2 text-sm font-bold text-[#80551F] transition hover:text-[#9A6426]"
            >
              Register your salon

              <ArrowRightIcon className="h-4 w-4" />
            </Link>
          </div>

          {/* Security footer */}
          <div className="mt-8 flex items-center justify-center gap-2 text-xs text-[#A69B87]">
            <ShieldCheckIcon className="h-4 w-4 text-[#9A6426]" />

            Your account information is handled securely.
          </div>

          {/* Mobile footer */}
          <div className="mt-8 text-center text-xs text-[#A69B87] lg:hidden">
            © {new Date().getFullYear()} KrownBraids. All rights reserved.
          </div>

        </section>
      </div>
    </main>
  );
}
