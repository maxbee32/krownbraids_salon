
"use client";

import { useState, useEffect, useRef } from "react";
import type { KeyboardEvent, ClipboardEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  EnvelopeIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  XMarkIcon,
  ArrowPathIcon,
  ShieldCheckIcon,
  LockClosedIcon,
  SparklesIcon,
  ArrowLeftIcon
} from "@heroicons/react/24/outline";

const RESEND_INTERVAL = 60;

export default function VerifyPage() {
  const router = useRouter();

  const [otp, setOtp] = useState(["", "", "", ""]);
  const [email, setEmail] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const [timer, setTimer] = useState(RESEND_INTERVAL);
  const [canResend, setCanResend] = useState(false);
  const [resendLoading, setResendLoading] = useState(false);
  const [resendSuccess, setResendSuccess] = useState(false);

  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const timerRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const resendMessageRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // --------------------------------------------------
  // Load verification email
  // --------------------------------------------------

  useEffect(() => {
    const pending = window.requestAnimationFrame(() => {
      const verifyEmail = localStorage.getItem("verifyEmail");

      if (verifyEmail) {
        setEmail(verifyEmail);
        return;
      }

      const userData = localStorage.getItem("adminData");

      if (userData) {
        try {
          const data = JSON.parse(userData);
          setEmail(data.email || "");
        } catch {
          console.error("Failed to parse user data");
        }
      }
    });
    return () => window.cancelAnimationFrame(pending);
  }, []);

  // --------------------------------------------------
  // Countdown timer
  // --------------------------------------------------

  const startCountdown = () => {
    if (timerRef.current) {
      clearInterval(timerRef.current);
    }

    setTimer(RESEND_INTERVAL);
    setCanResend(false);

    timerRef.current = setInterval(() => {
      setTimer((previous) => {
        if (previous <= 1) {
          if (timerRef.current) {
            clearInterval(timerRef.current);
            timerRef.current = null;
          }

          setCanResend(true);
          return 0;
        }

        return previous - 1;
      });
    }, 1000);
  };

  useEffect(() => {
    const pending = window.setTimeout(startCountdown, 0);

    return () => {
      window.clearTimeout(pending);
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }

      if (resendMessageRef.current) {
        clearTimeout(resendMessageRef.current);
      }
    };
  }, []);

  // --------------------------------------------------
  // Success redirect
  // --------------------------------------------------

  useEffect(() => {
    if (!success) return;

    const timeout = setTimeout(() => {
      router.push("/login");
    }, 3000);

    return () => clearTimeout(timeout);
  }, [success, router]);

  // --------------------------------------------------
  // OTP handlers
  // --------------------------------------------------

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

    const updatedOtp = [...otp];

    pastedData.split("").forEach((digit, index) => {
      updatedOtp[index] = digit;
    });

    setOtp(updatedOtp);
    setError(null);

    const focusIndex = Math.min(pastedData.length, 3);
    otpRefs.current[focusIndex]?.focus();
  };

  // --------------------------------------------------
  // Authentication token
  // --------------------------------------------------

  const getToken = () => {
    return localStorage.getItem("adminToken");
  };

  // --------------------------------------------------
  // Verify email
  // --------------------------------------------------

  const handleVerify = async () => {
    const otpCode = otp.join("");

    setError(null);

    if (otpCode.length !== 4) {
      setError("Please enter the complete 4-digit verification code.");
      return;
    }

    setLoading(true);

    try {
      const token = getToken();

      if (!token) {
        setError("Your verification session has expired. Please register again.");
        return;
      }

      const response = await fetch("/api/auth/verify", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          otp: otpCode,
        }),
      });

      const data = await response.json();

      if (response.ok) {
        setSuccess(true);

        localStorage.removeItem("verifyEmail");
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
      } else if (data.requiresNewToken) {
        setError(
          "Your verification session has expired. Please request a new verification code."
        );
      } else {
        setError(
          data.message || "Invalid verification code. Please try again."
        );
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  // --------------------------------------------------
  // Resend verification code
  // --------------------------------------------------

  const handleResend = async () => {
    setResendLoading(true);
    setError(null);
    setResendSuccess(false);

    try {
      const token = getToken();

      if (!token) {
        setError("Your verification session has expired. Please register again.");
        return;
      }

      const response = await fetch("/api/auth/verify", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
      });

      const data = await response.json();

      if (response.ok) {
        setResendSuccess(true);
        setOtp(["", "", "", ""]);

        startCountdown();

        otpRefs.current[0]?.focus();

        if (resendMessageRef.current) {
          clearTimeout(resendMessageRef.current);
        }

        resendMessageRef.current = setTimeout(() => {
          setResendSuccess(false);
        }, 3500);
      } else if (data.requiresNewToken) {
        setError(
          "Your verification session has expired. Please register again."
        );

        setTimeout(() => {
          router.push("/signup");
        }, 2000);
      } else {
        setError(
          data.message ||
            "Failed to resend verification code. Please try again."
        );
      }
    } catch {
      setError("Something went wrong. Please try again.");
    } finally {
      setResendLoading(false);
    }
  };

  // --------------------------------------------------
  // UI
  // --------------------------------------------------

  return (
    <main className="min-h-screen bg-[#E9D9A9] flex items-center justify-center px-4 py-8 sm:px-6 lg:px-8">

      {/* Background decoration */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-[#D6B77D]/20 blur-3xl" />
        <div className="absolute -bottom-40 -left-32 w-96 h-96 rounded-full bg-white/30 blur-3xl" />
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
              className="w-40 h-auto object-contain"
            />
          </Link>
        </div>

        <div className="grid lg:grid-cols-[0.9fr_1.1fr] bg-[#FFFEFB] rounded-[28px] shadow-[0_25px_80px_rgba(72,49,17,0.16)] overflow-hidden border border-[#E6DDCA]">

          {/* ==========================================
              BRAND PANEL
          ========================================== */}

          <section className="hidden lg:flex flex-col justify-between relative min-h-[650px] bg-[#302719] text-white p-10 xl:p-12 overflow-hidden">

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
                  Account verification
                </div>

                <h1 className="mt-7 text-4xl xl:text-[42px] leading-[1.15] font-semibold tracking-tight">
                  One more step
                  <br />
                  to get started.
                </h1>

                <p className="mt-6 max-w-sm text-[#D8CEBD] text-sm leading-7">
                  Verify your email address to activate your KrownBraids
                  account and access your salon management workspace.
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
                    <p className="font-semibold text-sm">
                      Protecting your account
                    </p>
                    <p className="text-xs text-[#C2B59F] mt-1 leading-5">
                      Email verification helps us confirm your account
                      belongs to you.
                    </p>
                  </div>
                </div>
              </div>

              <p className="text-xs text-[#A99B83]">
                © {new Date().getFullYear()} KrownBraids. All rights reserved.
              </p>
            </div>
          </section>

          {/* ==========================================
              VERIFICATION PANEL
          ========================================== */}

          <section className="px-6 py-10 sm:px-10 sm:py-12 lg:px-12 xl:px-16 flex flex-col justify-center min-h-[650px]">

            {success ? (
              <div className="text-center max-w-md mx-auto py-10">

                <div className="mx-auto w-20 h-20 rounded-full bg-[#EDF5E9] flex items-center justify-center">
                  <CheckCircleIcon className="w-11 h-11 text-[#527D42]" />
                </div>

                <h2 className="mt-7 text-3xl font-semibold text-[#302719]">
                  Email verified!
                </h2>

                <p className="mt-4 text-sm leading-7 text-[#74664F]">
                  Your KrownBraids account has been successfully verified.
                  You can now sign in to continue.
                </p>

                <div className="mt-8 rounded-2xl border border-[#E6DDCA] bg-[#F9F6EF] p-4">
                  <div className="flex items-center justify-center gap-2 text-sm font-medium text-[#6F552F]">
                    <CheckCircleIcon className="w-5 h-5" />
                    Verification complete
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
                    <EnvelopeIcon className="w-6 h-6 text-[#9A6426]" />
                  </div>

                  <p className="mt-7 text-xs font-bold tracking-[0.18em] uppercase text-[#9A6426]">
                    Email verification
                  </p>

                  <h2 className="mt-2 text-3xl sm:text-[34px] font-semibold tracking-tight text-[#302719]">
                    Verify your email
                  </h2>

                  <p className="mt-3 text-sm leading-6 text-[#81745F]">
                    Enter the verification code we sent to your email
                    address to activate your account.
                  </p>
                </div>

                {/* Email information */}
                <div className="mb-6 rounded-xl border border-[#EDE5D5] bg-[#FAF7F0] px-4 py-3.5">
                  <div className="flex items-start gap-3">
                    <EnvelopeIcon className="w-5 h-5 shrink-0 text-[#9A6426] mt-0.5" />

                    <div className="min-w-0">
                      <p className="text-xs font-semibold text-[#6F552F]">
                        Verification email sent to
                      </p>

                      <p className="mt-1 text-sm text-[#81745F] break-all">
                        {email || "Your registered email"}
                      </p>
                    </div>
                  </div>
                </div>

                {/* Error */}
                {error && (
                  <div
                    role="alert"
                    className="mb-5 flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4"
                  >
                    <XMarkIcon className="w-5 h-5 shrink-0 text-red-600 mt-0.5" />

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

                {/* Resend success */}
                {resendSuccess && (
                  <div
                    role="status"
                    className="mb-5 flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4"
                  >
                    <CheckCircleIcon className="w-5 h-5 shrink-0 text-green-700 mt-0.5" />

                    <p className="text-sm text-green-800">
                      A new verification code has been sent successfully.
                    </p>
                  </div>
                )}

                {/* OTP input */}
                <div className="mb-7">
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
                        id={`otp-${index}`}
                        ref={(element) => {
                          otpRefs.current[index] = element;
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

                {/* Verify button */}
                <button
                  type="button"
                  onClick={handleVerify}
                  disabled={loading || resendLoading}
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
                      Verifying email...
                    </>
                  ) : (
                    <>
                      Verify email
                      <ArrowRightIcon className="w-4 h-4" />
                    </>
                  )}
                </button>

                {/* Resend */}
                <div className="mt-8 pt-6 border-t border-[#EDE5D5] text-center">

                  <p className="text-sm text-[#81745F]">
                    Didn&apos;t receive the code?
                  </p>

                  <div className="mt-3">
                    {canResend ? (
                      <button
                        type="button"
                        onClick={handleResend}
                        disabled={resendLoading || loading}
                        className="inline-flex items-center justify-center gap-2 text-sm font-semibold text-[#9A6426] hover:text-[#80521F] transition disabled:opacity-50"
                      >
                        {resendLoading ? (
                          <>
                            <ArrowPathIcon className="w-4 h-4 animate-spin" />
                            Sending new code...
                          </>
                        ) : (
                          <>
                            <ArrowPathIcon className="w-4 h-4" />
                            Resend verification code
                          </>
                        )}
                      </button>
                    ) : (
                      <p className="text-sm text-[#A3947B]">
                        You can request another code in{" "}
                        <span className="font-semibold text-[#9A6426] tabular-nums">
                          {timer}s
                        </span>
                      </p>
                    )}
                  </div>

                  <Link
                    href="/login"
                    className="mt-6 inline-flex items-center gap-2 text-sm font-medium text-[#74664F] hover:text-[#9A6426] transition"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Back to sign in
                  </Link>
                </div>
              </>
            )}
          </section>
        </div>

        {/* Footer */}
        <div className="mt-6 flex items-center justify-center gap-2 text-xs text-[#74664F]">
          <ShieldCheckIcon className="w-4 h-4" />
          <span>Secure account verification · KrownBraids</span>
        </div>
      </div>
    </main>
  );
}
