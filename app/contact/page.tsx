
"use client";

import { useState, type FormEvent } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowLeftIcon,
  ArrowRightIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  BuildingStorefrontIcon,
  ShoppingBagIcon,
  LifebuoyIcon,
  CheckCircleIcon,
  ExclamationCircleIcon,
  ClockIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

const enquiryTypes = [
  "General enquiry",
  "Salon registration",
  "Account and bookings support",
  "Supplier partnership",
  "Technical support",
  "Other",
];

export default function ContactPage() {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    enquiryType: "General enquiry",
    subject: "",
    message: "",
  });

  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    message: string;
  } | null>(null);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement
    >
  ) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setStatus(null);
    setLoading(true);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || "Unable to send your message.");
      }

      setStatus({
        type: "success",
        message:
          "Your message has been submitted successfully. Our team will be in touch.",
      });

      setFormData({
        name: "",
        email: "",
        enquiryType: "General enquiry",
        subject: "",
        message: "",
      });
    } catch (error) {
      setStatus({
        type: "error",
        message:
          error instanceof Error
            ? error.message
            : "Something went wrong. Please try again.",
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-[#FFFEFB] text-[#302719]">

      {/* NAVIGATION */}

      <nav className="sticky top-0 z-50 border-b border-[#D8C58F] bg-white/95 backdrop-blur-xl">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">

          <Link href="/" aria-label="KrownBraids home">
            <Image
              src="/assets/img/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={180}
              height={60}
              className="h-10 w-auto object-contain"
              priority
            />
          </Link>

          <div className="flex items-center gap-3">

            <Link
              href="/"
              className="hidden sm:inline-flex items-center gap-2 text-sm font-semibold text-[#74664F] transition hover:text-[#9A6426]"
            >
              <ArrowLeftIcon className="h-4 w-4" />
              Back to home
            </Link>

            <Link
              href="/signup"
              className="inline-flex items-center gap-2 rounded-xl bg-[#9A6426] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#79501F]"
            >
              Get started
              <ArrowRightIcon className="h-4 w-4" />
            </Link>

          </div>

        </div>
      </nav>

      {/* HERO */}

      <section className="relative overflow-hidden border-b border-[#D8C58F] bg-[#E9D9A9] px-4 py-16 md:py-24">

        <div className="pointer-events-none absolute -right-20 -top-24 h-80 w-80 rounded-full bg-white/30 blur-3xl" />

        <div className="pointer-events-none absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#9A6426]/10 blur-3xl" />

        <div className="relative mx-auto max-w-7xl">

          <div className="max-w-3xl">

            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#D8C58F] bg-white/70 px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#9A6426]">

              <ChatBubbleLeftRightIcon className="h-4 w-4" />

              We&apos;re here to help

            </div>

            <h1 className="text-4xl font-extrabold leading-tight tracking-[-0.04em] text-[#302719] sm:text-5xl md:text-6xl">

              Let&apos;s talk about
              <span className="block text-[#9A6426]">
                your salon journey.
              </span>

            </h1>

            <p className="mt-6 max-w-2xl text-base leading-relaxed text-[#74664F] md:text-lg">

              Have a question about KrownBraids? Need help with your account,
              interested in becoming a supplier, or simply want to learn more?
              We&apos;d love to hear from you.

            </p>

          </div>

        </div>

      </section>

      {/* MAIN CONTACT CONTENT */}

      <section className="px-4 py-16 md:py-24">

        <div className="mx-auto grid max-w-7xl gap-12 lg:grid-cols-[0.8fr_1.2fr] lg:gap-20">

          {/* LEFT INFORMATION */}

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6426]">
              Get in touch
            </p>

            <h2 className="mt-4 text-3xl font-extrabold tracking-tight text-[#302719] md:text-4xl">
              How can we help?
            </h2>

            <p className="mt-5 text-sm leading-relaxed text-[#74664F] md:text-base">
              Whether you&apos;re running a salon, exploring our marketplace,
              or need assistance using the platform, choose the enquiry
              category that best describes what you need.
            </p>

            {/* Contact options */}

            <div className="mt-10 space-y-5">

              {[
                {
                  icon: BuildingStorefrontIcon,
                  title: "Salon owners",
                  description:
                    "Questions about registering your salon, managing bookings or using your account.",
                },
                {
                  icon: ShoppingBagIcon,
                  title: "Suppliers",
                  description:
                    "Interested in listing your products and reaching more beauty businesses?",
                },
                {
                  icon: LifebuoyIcon,
                  title: "Platform support",
                  description:
                    "Need help with an account, technical issue or platform feature?",
                },
                {
                  icon: EnvelopeIcon,
                  title: "General enquiries",
                  description:
                    "Have a question or suggestion? Send us a message using the form.",
                },
              ].map((item, index) => {
                const Icon = item.icon;

                return (
                  <div key={index} className="flex items-start gap-4">

                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#D8C58F] bg-[#F3E8C9]">
                      <Icon className="h-5 w-5 text-[#9A6426]" />
                    </div>

                    <div>
                      <h3 className="text-sm font-bold text-[#302719]">
                        {item.title}
                      </h3>

                      <p className="mt-1 text-sm leading-relaxed text-[#74664F]">
                        {item.description}
                      </p>
                    </div>

                  </div>
                );
              })}

            </div>

            {/* Trust information */}

            <div className="mt-10 rounded-2xl border border-[#D8C58F] bg-[#F3E8C9]/50 p-6">

              <div className="flex items-center gap-3">

                <ShieldCheckIcon className="h-6 w-6 text-[#9A6426]" />

                <h3 className="text-sm font-bold text-[#302719]">
                  Your information matters
                </h3>

              </div>

              <p className="mt-3 text-sm leading-relaxed text-[#74664F]">
                We use the information you submit to respond to your enquiry.
                Please avoid including passwords or sensitive personal
                information in your message.
              </p>

              <Link
                href="/privacy"
                className="mt-4 inline-flex items-center gap-2 text-sm font-bold text-[#9A6426] hover:text-[#79501F]"
              >
                Read our Privacy Policy
                <ArrowRightIcon className="h-4 w-4" />
              </Link>

            </div>

          </div>

          {/* CONTACT FORM */}

          <div className="rounded-3xl border border-[#D8C58F] bg-white p-6 shadow-xl shadow-[#302719]/5 sm:p-9 md:p-10">

            <div className="mb-8">

              <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6426]">
                Send us a message
              </p>

              <h2 className="mt-3 text-2xl font-extrabold text-[#302719]">
                We&apos;d love to hear from you.
              </h2>

              <p className="mt-2 text-sm text-[#74664F]">
                Fill in the details below and tell us how we can help.
              </p>

            </div>

            <form onSubmit={handleSubmit} className="space-y-6">

              {/* Name and email */}

              <div className="grid gap-5 sm:grid-cols-2">

                <div>
                  <label
                    htmlFor="name"
                    className="mb-2 block text-sm font-semibold text-[#302719]"
                  >
                    Full name <span className="text-[#9A6426]">*</span>
                  </label>

                  <input
                    id="name"
                    name="name"
                    type="text"
                    autoComplete="name"
                    required
                    maxLength={100}
                    value={formData.name}
                    onChange={handleChange}
                    placeholder="Your full name"
                    className="w-full rounded-xl border border-[#D8C58F] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A83] focus:border-[#9A6426] focus:ring-2 focus:ring-[#9A6426]/10"
                  />
                </div>

                <div>
                  <label
                    htmlFor="email"
                    className="mb-2 block text-sm font-semibold text-[#302719]"
                  >
                    Email address <span className="text-[#9A6426]">*</span>
                  </label>

                  <input
                    id="email"
                    name="email"
                    type="email"
                    autoComplete="email"
                    required
                    maxLength={254}
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="you@example.com"
                    className="w-full rounded-xl border border-[#D8C58F] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A83] focus:border-[#9A6426] focus:ring-2 focus:ring-[#9A6426]/10"
                  />
                </div>

              </div>

              {/* Enquiry type */}

              <div>

                <label
                  htmlFor="enquiryType"
                  className="mb-2 block text-sm font-semibold text-[#302719]"
                >
                  What is your enquiry about?
                  <span className="text-[#9A6426]"> *</span>
                </label>

                <select
                  id="enquiryType"
                  name="enquiryType"
                  required
                  value={formData.enquiryType}
                  onChange={handleChange}
                  className="w-full rounded-xl border border-[#D8C58F] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#302719] outline-none transition focus:border-[#9A6426] focus:ring-2 focus:ring-[#9A6426]/10"
                >
                  {enquiryTypes.map((type) => (
                    <option key={type} value={type}>
                      {type}
                    </option>
                  ))}
                </select>

              </div>

              {/* Subject */}

              <div>

                <label
                  htmlFor="subject"
                  className="mb-2 block text-sm font-semibold text-[#302719]"
                >
                  Subject <span className="text-[#9A6426]">*</span>
                </label>

                <input
                  id="subject"
                  name="subject"
                  type="text"
                  required
                  maxLength={150}
                  value={formData.subject}
                  onChange={handleChange}
                  placeholder="What would you like to discuss?"
                  className="w-full rounded-xl border border-[#D8C58F] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A83] focus:border-[#9A6426] focus:ring-2 focus:ring-[#9A6426]/10"
                />

              </div>

              {/* Message */}

              <div>

                <label
                  htmlFor="message"
                  className="mb-2 block text-sm font-semibold text-[#302719]"
                >
                  Your message <span className="text-[#9A6426]">*</span>
                </label>

                <textarea
                  id="message"
                  name="message"
                  required
                  rows={6}
                  minLength={10}
                  maxLength={5000}
                  value={formData.message}
                  onChange={handleChange}
                  placeholder="Tell us a little more about how we can help..."
                  className="w-full resize-y rounded-xl border border-[#D8C58F] bg-[#FFFEFB] px-4 py-3.5 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A83] focus:border-[#9A6426] focus:ring-2 focus:ring-[#9A6426]/10"
                />

                <p className="mt-2 text-right text-xs text-[#A69A83]">
                  {formData.message.length}/5000 characters
                </p>

              </div>

              {/* Status message */}

              {status && (
                <div
                  role="status"
                  aria-live="polite"
                  className={`flex items-start gap-3 rounded-xl border p-4 ${
                    status.type === "success"
                      ? "border-green-200 bg-green-50 text-green-800"
                      : "border-red-200 bg-red-50 text-red-800"
                  }`}
                >

                  {status.type === "success" ? (
                    <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  ) : (
                    <ExclamationCircleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  )}

                  <p className="text-sm leading-relaxed">
                    {status.message}
                  </p>

                </div>
              )}

              {/* Submit */}

              <button
                type="submit"
                disabled={loading}
                className="group flex w-full items-center justify-center gap-3 rounded-xl bg-[#9A6426] px-6 py-4 text-sm font-bold text-white shadow-lg shadow-[#9A6426]/10 transition hover:-translate-y-0.5 hover:bg-[#79501F] hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
              >

                {loading ? "Sending message..." : "Send message"}

                {!loading && (
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                )}

              </button>

              <p className="text-center text-xs leading-relaxed text-[#A69A83]">
                By submitting this form, you acknowledge that your
                information will be handled in accordance with our{" "}
                <Link
                  href="/privacy"
                  className="font-semibold text-[#9A6426] hover:underline"
                >
                  Privacy Policy
                </Link>.
              </p>

            </form>

          </div>

        </div>

      </section>

      {/* BOTTOM CTA */}

      <section className="border-t border-[#D8C58F] bg-[#E9D9A9] px-4 py-16">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-8 text-center md:flex-row md:text-left">

          <div>

            <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#9A6426]">
              Ready to get started?
            </p>

            <h2 className="mt-3 text-2xl font-extrabold text-[#302719] md:text-3xl">
              Give your salon the tools it deserves.
            </h2>

            <p className="mt-3 text-sm text-[#74664F]">
              Start your 60-day free trial with KrownBraids.
            </p>

          </div>

          <Link
            href="/signup"
            className="inline-flex shrink-0 items-center gap-3 rounded-xl bg-[#9A6426] px-7 py-4 text-sm font-bold text-white transition hover:bg-[#79501F]"
          >
            Register Your Salon
            <ArrowRightIcon className="h-4 w-4" />
          </Link>

        </div>

      </section>

      {/* FOOTER */}

      <footer className="border-t border-[#D8C58F] bg-white px-4 py-8">

        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-4 sm:flex-row">

          <Link href="/" aria-label="KrownBraids home">
            <Image
              src="/assets/img/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={150}
              height={50}
              className="h-9 w-auto object-contain"
            />
          </Link>

          <div className="flex flex-wrap items-center justify-center gap-5 text-xs font-medium text-[#74664F]">

            <Link href="/" className="transition hover:text-[#9A6426]">
              Home
            </Link>

            <Link href="/terms" className="transition hover:text-[#9A6426]">
              Terms
            </Link>

            <Link href="/privacy" className="transition hover:text-[#9A6426]">
              Privacy
            </Link>

            <Link href="/signup" className="transition hover:text-[#9A6426]">
              Register
            </Link>

          </div>

          <p className="text-xs font-medium text-[#74664F]">
            © {new Date().getFullYear()} KrownBraids
          </p>

        </div>

      </footer>

    </main>
  );
}
