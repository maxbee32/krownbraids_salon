
"use client";

import { useState, useEffect, Suspense, useRef } from "react";
import type { KeyboardEvent, ClipboardEvent, FormEvent } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  ArrowRightIcon,
  ArrowLeftIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  SparklesIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

function ResetPasswordContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const emailFromQuery = searchParams.get("email") || "";

  const [editedEmail, setEmail] = useState<{ query: string; email: string } | null>(null);
  const email = editedEmail?.query === emailFromQuery ? editedEmail.email : emailFromQuery;
  const [otp, setOtp] = useState(["", "", "", ""]);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const firstOtpRef = useRef<HTMLInputElement>(null);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);

  useEffect(() => {
    if (!success) {
      const timer = window.setTimeout(() => {
        firstOtpRef.current?.focus();
      }, 300);

      return () => window.clearTimeout(timer);
    }
  }, [success]);

  useEffect(() => {
    if (!success) return;

    const timer = window.setTimeout(() => {
      router.push("/login");
    }, 2500);

    return () => window.clearTimeout(timer);
  }, [success, router]);

  const handleOtpChange = (index: number, value: string) => {
    if (!/^\d*$/.test(value)) return;
    if (value.length > 1) return;

    const updatedOtp = [...otp];
    updatedOtp[index] = value;
    setOtp(updatedOtp);
    setError(null);

    if (value && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (
    index: number,
    event: KeyboardEvent<HTMLInputElement>
  ) => {
    if (
      event.key === "Backspace" &&
      !otp[index] &&
      index > 0
    ) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowLeft" && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }

    if (event.key === "ArrowRight" && index < 3) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (event: ClipboardEvent<HTMLInputElement>) => {
    event.preventDefault();

    const pastedData = event.clipboardData
      .getData("text")
      .replace(/\D/g, "")
      .slice(0, 4);

    if (!pastedData) return;

    const digits = [...otp];

    pastedData.split("").forEach((digit, index) => {
      digits[index] = digit;
    });

    setOtp(digits);
    setError(null);

    const focusIndex = Math.min(pastedData.length, 3);
    otpRefs.current[focusIndex]?.focus();
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);

    const normalizedEmail = email.trim();
    const otpCode = otp.join("");

    if (!normalizedEmail) {
      setError("Please enter your email address.");
      return;
    }

    if (otpCode.length !== 4) {
      setError("Please enter the complete 4-digit reset code.");
      return;
    }

    if (newPassword.length < 8) {
      setError("Your password must contain at least 8 characters.");
      return;
    }

    if (newPassword !== confirmPassword) {
      setError("Your passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const res = await fetch("/api/auth/reset-password", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          email: normalizedEmail,
          otp: otpCode,
          newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        throw new Error(data.message || "Failed to reset password.");
      }

      setSuccess(true);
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

  return (
    <main className="min-h-screen bg-[#E9D9A9] flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">

      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 h-96 w-96 rounded-full bg-[#D6B77D]/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 h-96 w-96 rounded-full bg-white/30 blur-3xl" />
      </div>

      <div className="relative w-full max-w-5xl">

        {/* Mobile logo */}
        <div className="lg:hidden flex justify-center mb-6">
          <Link href="/" aria-label="KrownBraids home">
            <Image
              src="/assets/img/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={180}
              height={65}
              priority
              className="h-auto w-40 object-contain"
            />
          </Link>
        </div>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] bg-[#FFFEFB] rounded-[28px] shadow-[0_25px_80px_rgba(72,49,17,0.16)] overflow-hidden border border-[#E6DDCA]">

          {/* Brand panel */}
          <section className="hidden lg:flex flex-col justify-between relative min-h-[690px] bg-[#302719] text-white p-10 xl:p-12 overflow-hidden">

            <div className="absolute inset-0 opacity-15">
              <Image
                src="/assets/img/krown-image2.png"
                alt=""
                fill
                className="object-cover"
              />
            </div>

            <div className="absolute inset-0 bg-gradient-to-br from-[#302719]/95 via-[#302719]/85 to-[#49351D]/90" />

            <div className="relative z-10">
              <Link href="/" aria-label="KrownBraids home">
                <Image
                  src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                  alt="KrownBraids"
                  width={190}
                  height={75}
                  priority
                  className="w-48 h-auto object-contain"
                />
              </Link>

              <div className="mt-20">
                <div className="inline-flex items-center gap-2 rounded-full border border-[#D6B77D]/30 bg-[#D6B77D]/10 px-4 py-2 text-[#E8CC9B] text-xs font-semibold tracking-wider uppercase">
                  <ShieldCheckIcon className="w-4 h-4" />
                  Account security
                </div>

                <h1 className="mt-7 text-4xl xl:text-[42px] leading-[1.15] font-semibold tracking-tight">
                  A fresh start
                  <br />
                  for your account.
                </h1>

                <p className="mt-6 max-w-sm text-[#D8CEBD] text-sm leading-7">
                  Create a new password and get back to managing your salon
                  with confidence. Your account security matters to us.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-5">
              <div className="border-t border-white/10 pt-6">
                <div className="flex items-start gap-4">
                  <div className="h-11 w-11 shrink-0 rounded-xl bg-[#D6B77D]/15 flex items-center justify-center">
                    <LockClosedIcon className="w-5 h-5 text-[#E8CC9B]" />
                  </div>
                  <div>
                    <p className="font-semibold text-sm">Secure password recovery</p>
                    <p className="text-xs text-[#C2B59F] mt-1 leading-5">
                      Only a valid reset code can authorize a password change.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#A99B83]">
                © {new Date().getFullYear()} KrownBraids. All rights reserved.
              </p>
            </div>
          </section>

          {/* Form panel */}
          <section className="px-6 py-9 sm:px-10 sm:py-12 lg:px-12 xl:px-16 flex flex-col justify-center min-h-[650px]">

            {success ? (
              <div className="text-center max-w-md mx-auto py-10">

                <div className="mx-auto w-20 h-20 rounded-full bg-[#EDF5E9] flex items-center justify-center">
                  <CheckCircleIcon className="w-11 h-11 text-[#527D42]" />
                </div>

                <h2 className="mt-7 text-3xl font-semibold text-[#302719]">
                  Password updated
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#74664F]">
                  Your password has been successfully changed. You can now
                  sign in using your new password.
                </p>

                <div className="mt-8 rounded-2xl border border-[#E6DDCA] bg-[#F9F6EF] p-4">
                  <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#6F552F]">
                    <CheckCircleIcon className="w-5 h-5" />
                    Password reset complete
                  </div>
                  <p className="mt-2 text-xs text-[#81745F]">
                    Redirecting you to sign in...
                  </p>
                </div>

                <Link
                  href="/login"
                  className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#9A6426] hover:text-[#80521F]"
                >
                  Continue to sign in
                  <ArrowRightIcon className="w-4 h-4" />
                </Link>
              </div>
            ) : (
              <>
                {/* Heading */}
                <div className="mb-8">
                  <div className="w-12 h-12 rounded-2xl bg-[#F5EBD8] flex items-center justify-center">
                    <KeyIcon className="w-6 h-6 text-[#9A6426]" />
                  </div>

                  <p className="mt-7 text-xs font-bold tracking-[0.18em] uppercase text-[#9A6426]">
                    Password recovery
                  </p>

                  <h2 className="mt-2 text-3xl sm:text-[34px] font-semibold tracking-tight text-[#302719]">
                    Reset your password
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#81745F]">
                    Enter your verification code and choose a new password
                    for your KrownBraids account.
                  </p>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="mb-6 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                  >
                    <ExclamationTriangleIcon className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />

                    <p className="flex-1 text-sm text-red-700">
                      {error}
                    </p>

                    <button
                      type="button"
                      onClick={() => setError(null)}
                      aria-label="Dismiss error"
                      className="text-red-400 hover:text-red-700"
                    >
                      <XMarkIcon className="w-5 h-5" />
                    </button>
                  </div>
                )}

                <form onSubmit={handleSubmit} className="space-y-6">

                  {/* Email */}
                  {!emailFromQuery && (
                    <div>
                      <label
                        htmlFor="reset-email"
                        className="block text-sm font-semibold text-[#403626] mb-2"
                      >
                        Email address
                      </label>

                      <div className="relative">
                        <EnvelopeIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A3947B]" />

                        <input
                          id="reset-email"
                          type="email"
                          value={email}
                          onChange={(e) => setEmail({ query: emailFromQuery, email: e.target.value })}
                          required
                          autoComplete="email"
                          placeholder="you@example.com"
                          className="w-full rounded-xl border border-[#E6DDCA] bg-white py-3.5 pl-12 pr-4 text-sm text-[#302719] placeholder:text-[#B6AA96] outline-none transition focus:border-[#B38A4D] focus:ring-4 focus:ring-[#D6B77D]/20"
                        />
                      </div>
                    </div>
                  )}

                  {/* Email information */}
                  <div className="rounded-xl border border-[#EDE5D5] bg-[#FAF7F0] px-4 py-3.5">
                    <div className="flex items-start gap-3">
                      <EnvelopeIcon className="w-5 h-5 shrink-0 text-[#9A6426] mt-0.5" />
                      <div className="min-w-0">
                        <p className="text-xs font-semibold text-[#6F552F]">
                          Verification email
                        </p>
                        <p className="mt-1 text-sm text-[#81745F] break-all">
                          {email || "Enter your email address"}
                        </p>
                      </div>
                    </div>
                  </div>

                  {/* OTP */}
                  <div>
                    <div className="flex items-center justify-between mb-3">
                      <label className="text-sm font-semibold text-[#403626]">
                        Verification code
                      </label>
                      <span className="text-xs text-[#A3947B]">
                        4-digit code
                      </span>
                    </div>

                    <div className="flex justify-between gap-2 sm:gap-3">
                      {otp.map((digit, index) => (
                        <input
                          key={index}
                          id={`reset-otp-${index}`}
                          ref={(element) => {
                            otpRefs.current[index] = element;
                            if (index === 0) {
                              firstOtpRef.current = element;
                            }
                          }}
                          type="text"
                          inputMode="numeric"
                          pattern="[0-9]*"
                          maxLength={1}
                          value={digit}
                          onChange={(e) =>
                            handleOtpChange(index, e.target.value)
                          }
                          onKeyDown={(e) => handleKeyDown(index, e)}
                          onPaste={handlePaste}
                          autoComplete={index === 0 ? "one-time-code" : "off"}
                          aria-label={`Verification code digit ${index + 1}`}
                          className="w-full max-w-[68px] h-[62px] rounded-xl border border-[#E6DDCA] bg-white text-center text-2xl font-semibold text-[#302719] outline-none transition hover:border-[#CDB78F] focus:border-[#9A6426] focus:ring-4 focus:ring-[#D6B77D]/20"
                        />
                      ))}
                    </div>

                    <p className="mt-3 text-xs text-[#A3947B]">
                      Enter the 4-digit code sent to your email address.
                    </p>
                  </div>

                  {/* New password */}
                  <div>
                    <label
                      htmlFor="new-password"
                      className="block text-sm font-semibold text-[#403626] mb-2"
                    >
                      New password
                    </label>

                    <div className="relative">
                      <LockClosedIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A3947B]" />

                      <input
                        id="new-password"
                        type={showPassword ? "text" : "password"}
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        required
                        minLength={8}
                        autoComplete="new-password"
                        placeholder="At least 8 characters"
                        className="w-full rounded-xl border border-[#E6DDCA] bg-white py-3.5 pl-12 pr-12 text-sm text-[#302719] placeholder:text-[#B6AA96] outline-none transition focus:border-[#B38A4D] focus:ring-4 focus:ring-[#D6B77D]/20"
                      />

                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        aria-label={showPassword ? "Hide password" : "Show password"}
                        className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A3947B] hover:text-[#6F552F]"
                      >
                        {showPassword ? (
                          <EyeSlashIcon className="w-5 h-5" />
                        ) : (
                          <EyeIcon className="w-5 h-5" />
                        )}
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-[#A3947B]">
                      Use at least 8 characters.
                    </p>
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label
                      htmlFor="confirm-password"
                      className="block text-sm font-semibold text-[#403626] mb-2"
                    >
                      Confirm new password
                    </label>

                    <div className="relative">
                      <LockClosedIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-[#A3947B]" />

                      <input
                        id="confirm-password"
                        type={showPassword ? "text" : "password"}
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        required
                        autoComplete="new-password"
                        placeholder="Re-enter your new password"
                        className="w-full rounded-xl border border-[#E6DDCA] bg-white py-3.5 pl-12 pr-4 text-sm text-[#302719] placeholder:text-[#B6AA96] outline-none transition focus:border-[#B38A4D] focus:ring-4 focus:ring-[#D6B77D]/20"
                      />
                    </div>
                  </div>

                  {/* Submit */}
                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-5 py-4 text-sm font-semibold text-white shadow-lg shadow-[#9A6426]/15 transition hover:bg-[#80521F] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <svg
                          className="h-5 w-5 animate-spin"
                          viewBox="0 0 24 24"
                          fill="none"
                          aria-hidden="true"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          />
                          <path
                            className="opacity-90"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z"
                          />
                        </svg>
                        Updating password...
                      </>
                    ) : (
                      <>
                        Reset password
                        <ArrowRightIcon className="w-4 h-4" />
                      </>
                    )}
                  </button>
                </form>

                {/* Footer links */}
                <div className="mt-8 pt-6 border-t border-[#EDE5D5] space-y-4 text-center">
                  <p className="text-sm text-[#81745F]">
                    Didn&apos;t receive a code?{" "}
                    <Link
                      href={
                        email
                          ? `/forgot-password?email=${encodeURIComponent(email)}`
                          : "/forgot-password"
                      }
                      className="font-semibold text-[#9A6426] hover:text-[#80521F]"
                    >
                      Send another code
                    </Link>
                  </p>

                  <Link
                    href="/login"
                    className="inline-flex items-center gap-2 text-sm font-medium text-[#74664F] hover:text-[#9A6426] transition"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to sign in
                  </Link>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Page footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#74664F]">
          <ShieldCheckIcon className="w-4 h-4" />
          <span>Secure password recovery · KrownBraids</span>
        </div>
      </div>
    </main>
  );
}

export default function ResetPasswordPage() {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#E9D9A9] flex items-center justify-center">
          <div className="text-center">
            <div className="w-11 h-11 mx-auto rounded-full border-4 border-[#D6B77D] border-t-[#9A6426] animate-spin" />
            <p className="mt-4 text-sm text-[#74664F]">
              Preparing secure password recovery...
            </p>
          </div>
        </div>
      }
    >
      <ResetPasswordContent />
    </Suspense>
  );
}
