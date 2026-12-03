
"use client";

import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import Link from "next/link";

import {
  EnvelopeIcon,
  KeyIcon,
  EyeIcon,
  EyeSlashIcon,
  UserIcon,
  PhoneIcon,
  ArrowRightIcon,
  CheckCircleIcon,
  ShieldCheckIcon,
  SparklesIcon,
  BuildingStorefrontIcon,
  LockClosedIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

interface RegistrationForm {
  firstName: string;
  lastName: string;
  email: string;
  phoneNumber: string;
  password: string;
  confirmPassword: string;
}

const initialForm: RegistrationForm = {
  firstName: "",
  lastName: "",
  email: "",
  phoneNumber: "",
  password: "",
  confirmPassword: "",
};

export default function SignupPage() {
  const router = useRouter();

  const [form, setForm] = useState<RegistrationForm>(initialForm);

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [agreeTerms, setAgreeTerms] = useState(false);
  const [marketingOptIn, setMarketingOptIn] = useState(false);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined" && localStorage.getItem("adminToken")) {
      router.replace("/dashboard");
    }
  }, [router]);

  const updateField = (field: keyof RegistrationForm, value: string) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));

    if (error) setError("");
  };

  const validateForm = () => {
    if (
      !form.firstName.trim() ||
      !form.lastName.trim() ||
      !form.email.trim() ||
      !form.phoneNumber.trim() ||
      !form.password ||
      !form.confirmPassword
    ) {
      return "Please complete all required fields.";
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      return "Please enter a valid email address.";
    }

    if (form.password.length < 8) {
      return "Your password must contain at least 8 characters.";
    }

    if (form.password !== form.confirmPassword) {
      return "Your passwords do not match.";
    }

    const normalizedPhone = form.phoneNumber.replace(/\s/g, "");

    if (
      !/^(?:\+44\s?7\d{3}|07\d{3})\s?\d{3}\s?\d{3}$/.test(
        normalizedPhone
      )
    ) {
      return "Please enter a valid UK mobile number.";
    }

    if (!agreeTerms) {
      return "Please accept the Terms and Conditions to continue.";
    }

    return "";
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    const validationError = validateForm();

    if (validationError) {
      setError(validationError);
      return;
    }

    setLoading(true);

    try {
      const response = await fetch("/api/auth/register", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          firstName: form.firstName.trim(),
          lastName: form.lastName.trim(),
          email: form.email.trim(),
          phoneNumber: form.phoneNumber.trim(),
          password: form.password,
          marketingOptIn,
          country: "GB",
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        throw new Error(
          data.message || data.error || "Registration failed. Please try again."
        );
      }

      setSuccess(
        "Your account has been created successfully. Redirecting to email verification..."
      );

      if (data.token) {
        localStorage.setItem("adminToken", data.token);
      }

      if (data.user) {
        localStorage.setItem("adminData", JSON.stringify(data.user));
      }

      localStorage.setItem("verifyEmail", form.email.trim());

      setTimeout(() => {
        router.push("/verify");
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
    "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] py-3.5 pl-11 pr-4 text-sm text-[#302719] placeholder:text-[#A69B87] outline-none transition-all duration-200 hover:border-[#C7A66C] focus:border-[#9A6426] focus:ring-4 focus:ring-[#9A6426]/10";

  const labelClass =
    "mb-2 block text-sm font-semibold text-[#493C2B]";

  const iconClass =
    "pointer-events-none absolute left-3.5 top-1/2 h-5 w-5 -translate-y-1/2 text-[#9A6426]";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#E9D9A9] px-4 py-8 sm:px-6 lg:px-8">

      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-32 -top-32 h-96 w-96 rounded-full bg-white/25 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-20 h-[30rem] w-[30rem] rounded-full bg-[#B88A4B]/20 blur-3xl" />

      <div className="relative mx-auto flex min-h-[calc(100vh-4rem)] max-w-7xl items-center justify-center">

        {/* Registration layout */}
        <div className="grid w-full max-w-5xl overflow-hidden rounded-[2rem] border border-white/60 bg-[#FFFEFB] shadow-[0_25px_80px_rgba(72,52,22,0.16)] lg:grid-cols-[0.9fr_1.1fr]">

          {/* Left brand panel */}
          <aside className="relative hidden flex-col justify-between overflow-hidden bg-[#302719] p-10 text-white lg:flex xl:p-12">

            <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full border border-[#D6B77D]/20" />
            <div className="absolute -right-12 -top-12 h-48 w-48 rounded-full border border-[#D6B77D]/20" />
            <div className="absolute -bottom-32 -left-24 h-80 w-80 rounded-full bg-[#9A6426]/20 blur-2xl" />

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
                  THE SALON BUSINESS PLATFORM
                </div>

                <h1 className="max-w-md text-4xl font-semibold leading-[1.2] tracking-tight xl:text-5xl">
                  Your salon.
                  <br />
                  Your brand.
                  <br />
                  <span className="text-[#D6B77D]">
                    Your next chapter.
                  </span>
                </h1>

                <p className="mt-6 max-w-sm text-base leading-7 text-white/65">
                  Create your KrownBraids account and take a more organised
                  approach to managing your salon business.
                </p>
              </div>
            </div>

            <div className="relative z-10 space-y-5">
              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                  <BuildingStorefrontIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    Manage your salon
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-white/55">
                    Bring your salon operations into one organised space.
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#D6B77D]/15 text-[#E9D9A9]">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-semibold text-white">
                    A secure business account
                  </h3>
                  <p className="mt-1 text-sm leading-6 text-white/55">
                    Your account is protected with secure authentication.
                  </p>
                </div>
              </div>

              <div className="border-t border-white/10 pt-6 text-xs text-white/40">
                © {new Date().getFullYear()} KrownBraids. All rights reserved.
              </div>
            </div>
          </aside>

          {/* Right registration panel */}
          <section className="px-6 py-8 sm:px-10 sm:py-10 lg:px-12 lg:py-12">

            {/* Mobile brand */}
            <div className="mb-8 flex items-center justify-between lg:hidden">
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
            <div className="mb-8">
              <div className="mb-4 inline-flex items-center gap-2 rounded-full bg-[#F4EBD8] px-3 py-1.5 text-xs font-semibold text-[#80551F]">
                <BuildingStorefrontIcon className="h-4 w-4" />
                CREATE YOUR ACCOUNT
              </div>

              <h2 className="text-3xl font-bold tracking-tight text-[#302719] sm:text-4xl">
                Get started
              </h2>

              <p className="mt-2 text-sm leading-6 text-[#81745F]">
                Set up your account and start building your salon business
                presence with KrownBraids.
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Personal information */}
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EBD9] text-sm font-bold text-[#9A6426]">
                    01
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#302719]">
                      Personal information
                    </h3>
                    <p className="text-xs text-[#9A8D77]">
                      Tell us who will manage this account.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                  {/* First name */}
                  <div>
                    <label htmlFor="firstName" className={labelClass}>
                      First name <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <UserIcon className={iconClass} />
                      <input
                        id="firstName"
                        type="text"
                        autoComplete="given-name"
                        placeholder="Enter first name"
                        value={form.firstName}
                        onChange={(e) =>
                          updateField("firstName", e.target.value)
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  {/* Last name */}
                  <div>
                    <label htmlFor="lastName" className={labelClass}>
                      Last name <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <UserIcon className={iconClass} />
                      <input
                        id="lastName"
                        type="text"
                        autoComplete="family-name"
                        placeholder="Enter last name"
                        value={form.lastName}
                        onChange={(e) =>
                          updateField("lastName", e.target.value)
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Contact information */}
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EBD9] text-sm font-bold text-[#9A6426]">
                    02
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#302719]">
                      Contact information
                    </h3>
                    <p className="text-xs text-[#9A8D77]">
                      We will use these details for account communication.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">

                  {/* Email */}
                  <div>
                    <label htmlFor="email" className={labelClass}>
                      Email address <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <EnvelopeIcon className={iconClass} />
                      <input
                        id="email"
                        type="email"
                        autoComplete="email"
                        placeholder="you@example.com"
                        value={form.email}
                        onChange={(e) =>
                          updateField("email", e.target.value)
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                  </div>

                  {/* Phone */}
                  <div>
                    <label htmlFor="phoneNumber" className={labelClass}>
                      UK mobile number{" "}
                      <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <PhoneIcon className={iconClass} />
                      <input
                        id="phoneNumber"
                        type="tel"
                        autoComplete="tel"
                        placeholder="07123 456789"
                        value={form.phoneNumber}
                        onChange={(e) =>
                          updateField("phoneNumber", e.target.value)
                        }
                        className={inputClass}
                        required
                      />
                    </div>
                    <p className="mt-2 text-xs text-[#9A8D77]">
                      Use a valid UK mobile number.
                    </p>
                  </div>
                </div>
              </div>

              {/* Security */}
              <div>
                <div className="mb-4 flex items-center gap-3">
                  <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F3EBD9] text-sm font-bold text-[#9A6426]">
                    03
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-[#302719]">
                      Account security
                    </h3>
                    <p className="text-xs text-[#9A8D77]">
                      Create a strong password for your account.
                    </p>
                  </div>
                </div>

                <div className="space-y-4">

                  {/* Password */}
                  <div>
                    <label htmlFor="password" className={labelClass}>
                      Password <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <KeyIcon className={iconClass} />
                      <input
                        id="password"
                        type={showPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Create a password"
                        value={form.password}
                        onChange={(e) =>
                          updateField("password", e.target.value)
                        }
                        className={`${inputClass} pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() => setShowPassword(!showPassword)}
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A8D77] transition hover:text-[#80551F]"
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? (
                          <EyeSlashIcon className="h-5 w-5" />
                        ) : (
                          <EyeIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>

                    <p className="mt-2 text-xs text-[#9A8D77]">
                      Use at least 8 characters.
                    </p>
                  </div>

                  {/* Confirm password */}
                  <div>
                    <label htmlFor="confirmPassword" className={labelClass}>
                      Confirm password{" "}
                      <span className="text-[#B76B3F]">*</span>
                    </label>
                    <div className="relative">
                      <LockClosedIcon className={iconClass} />
                      <input
                        id="confirmPassword"
                        type={showConfirmPassword ? "text" : "password"}
                        autoComplete="new-password"
                        placeholder="Re-enter your password"
                        value={form.confirmPassword}
                        onChange={(e) =>
                          updateField("confirmPassword", e.target.value)
                        }
                        className={`${inputClass} pr-12`}
                        required
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[#9A8D77] transition hover:text-[#80551F]"
                        aria-label={
                          showConfirmPassword
                            ? "Hide password"
                            : "Show password"
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeSlashIcon className="h-5 w-5" />
                        ) : (
                          <EyeIcon className="h-5 w-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  {/* Password match indicator */}
                  {form.confirmPassword.length > 0 && (
                    <div
                      className={`flex items-center gap-2 text-xs font-medium ${
                        form.password === form.confirmPassword
                          ? "text-green-700"
                          : "text-[#B76B3F]"
                      }`}
                    >
                      {form.password === form.confirmPassword ? (
                        <CheckCircleIcon className="h-4 w-4" />
                      ) : (
                        <ExclamationCircleIcon className="h-4 w-4" />
                      )}

                      {form.password === form.confirmPassword
                        ? "Passwords match"
                        : "Passwords do not match"}
                    </div>
                  )}
                </div>
              </div>

              {/* Terms and preferences */}
              <div className="space-y-4 border-t border-[#EDE5D5] pt-5">

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={agreeTerms}
                    onChange={(e) => {
                      setAgreeTerms(e.target.checked);
                      if (error) setError("");
                    }}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9A6426]"
                  />
                  <span className="text-xs leading-5 text-[#766A57]">
                    I agree to the{" "}
                    <Link
                      href="/terms"
                      className="font-semibold text-[#80551F] underline underline-offset-2 hover:text-[#9A6426]"
                    >
                      Terms and Conditions
                    </Link>{" "}
                    and{" "}
                    <Link
                      href="/privacy"
                      className="font-semibold text-[#80551F] underline underline-offset-2 hover:text-[#9A6426]"
                    >
                      Privacy Policy
                    </Link>
                    . <span className="text-[#B76B3F]">*</span>
                  </span>
                </label>

                <label className="flex cursor-pointer items-start gap-3">
                  <input
                    type="checkbox"
                    checked={marketingOptIn}
                    onChange={(e) => setMarketingOptIn(e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 cursor-pointer accent-[#9A6426]"
                  />
                  <span className="text-xs leading-5 text-[#766A57]">
                    I would like to receive product updates, business tips
                    and occasional offers from KrownBraids. I can unsubscribe
                    at any time.
                  </span>
                </label>
              </div>

              {/* Error */}
              {error && (
                <div
                  role="alert"
                  className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
                >
                  <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{error}</p>
                </div>
              )}

              {/* Success */}
              {success && (
                <div
                  role="status"
                  className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm text-green-800"
                >
                  <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <p>{success}</p>
                </div>
              )}

              {/* Submit */}
              <button
                type="submit"
                disabled={loading || !!success}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#9A6426] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#9A6426]/20 transition-all duration-200 hover:-translate-y-0.5 hover:bg-[#80521F] hover:shadow-xl hover:shadow-[#9A6426]/25 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
              >
                {loading ? (
                  <>
                    <span className="h-5 w-5 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                    Creating your account...
                  </>
                ) : (
                  <>
                    Create My Account
                    <ArrowRightIcon className="h-5 w-5 transition-transform group-hover:translate-x-1" />
                  </>
                )}
              </button>

              <div className="flex items-center justify-center gap-2 text-xs text-[#9A8D77]">
                <ShieldCheckIcon className="h-4 w-4 text-[#9A6426]" />
                Your information is handled securely.
              </div>
            </form>

            {/* Login */}
            <div className="mt-8 border-t border-[#EDE5D5] pt-6 text-center">
              <p className="text-sm text-[#81745F]">
                Already have a KrownBraids account?{" "}
                <Link
                  href="/login"
                  className="font-bold text-[#80551F] transition hover:text-[#9A6426]"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Mobile footer */}
            <div className="mt-8 text-center text-xs text-[#A69B87] lg:hidden">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </div>

          </section>
        </div>
      </div>
    </main>
  );
}
