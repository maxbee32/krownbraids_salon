
"use client";

import { useState, useEffect, type ComponentType, type SVGProps, type FormEvent } from "react";
import Link from "next/link";

import {
  LifebuoyIcon,
  EnvelopeIcon,
  ChatBubbleLeftRightIcon,
  PhoneIcon,
  PaperAirplaneIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  BookOpenIcon,
  ArrowTopRightOnSquareIcon,
  MagnifyingGlassIcon,
  ClockIcon,
  SparklesIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface FAQItem {
  id: string;
  category: string;
  question: string;
  answer: string;
}

interface TicketForm {
  subject: string;
  category: string;
  priority: "low" | "normal" | "high";
  message: string;
}

type IconComponent = ComponentType<SVGProps<SVGSVGElement>>;

/* ------------------------------------------------------------------ */
/* Data                                                                */
/* ------------------------------------------------------------------ */

const FAQ_ITEMS: FAQItem[] = [
  {
    id: "faq-1",
    category: "Account",
    question: "My salon application is still pending — how long does it take?",
    answer:
      "Our team typically completes reviews within 24–48 hours. You'll receive an email as soon as your account is approved. If it's been longer, please open a ticket and we'll look into it.",
  },
  {
    id: "faq-2",
    category: "Account",
    question: "Why was my salon application rejected?",
    answer:
      "Rejections are usually due to incomplete business details, an unverified address, or missing documentation. The exact reason is shown on your dashboard. You can update your details from Settings and resubmit — no need to contact support unless you have questions.",
  },
  {
    id: "faq-3",
    category: "Bookings",
    question: "How do I manage bookings from clients?",
    answer:
      "Every booking appears in the Bookings tab, grouped by day. You can confirm, cancel, complete, or reopen any booking from there. Clients receive automatic reminders 48 hours and 2 hours before their appointment.",
  },
  {
    id: "faq-4",
    category: "Payments",
    question: "When do I get paid for completed services?",
    answer:
      "Funds are held securely when a client books, then released to your account within 3 working days of the service being marked as complete. You can see the exact release dates on the Revenue page.",
  },
  {
    id: "faq-5",
    category: "Marketplace",
    question: "How do I order products from suppliers?",
    answer:
      "Open the Marketplace tab, browse by category, and add items to your cart. Checkout is a single step — you pay via your saved payment method and the supplier ships directly to you. Delivery times vary by supplier.",
  },
  {
    id: "faq-6",
    category: "Subscription",
    question: "What happens if my subscription expires?",
    answer:
      "Your salon will be hidden from the marketplace and new bookings will stop, but you keep access to your data during a 30-day grace period. You can reactivate any time from the Subscription tab.",
  },
  {
    id: "faq-7",
    category: "Account",
    question: "How do I change my password?",
    answer:
      "Go to Settings → Security. Enter your current password, then your new password twice. If you've forgotten your password, sign out and use the 'Forgot password' link on the login page.",
  },
  {
    id: "faq-8",
    category: "Bookings",
    question: "Can I block out time for holidays?",
    answer:
      "Yes. Go to Settings → Hours and mark the relevant days as 'Closed', or set a later open time. Existing bookings aren't affected — you'll need to cancel those manually from the Bookings tab.",
  },
];

const TICKET_CATEGORIES = [
  "Account & profile",
  "Bookings",
  "Payments",
  "Marketplace",
  "Subscription",
  "Bug report",
  "Something else",
];

const FAQ_CATEGORIES = [
  "All",
  ...Array.from(new Set(FAQ_ITEMS.map((faq) => faq.category))),
];

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function SupportPage() {
  const [ticket, setTicket] = useState<TicketForm>({
    subject: "",
    category: TICKET_CATEGORIES[0],
    priority: "normal",
    message: "",
  });

  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [openFaq, setOpenFaq] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState("All");

  /* ---------- Session expiring listener ---------- */

  useEffect(() => {
    const handler = () => {
      setError(null);
      setSubmitting(false);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  /* ---------- Derived data ---------- */

  const filteredFAQs = FAQ_ITEMS.filter((faq) => {
    if (activeCategory !== "All" && faq.category !== activeCategory) {
      return false;
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      return (
        faq.question.toLowerCase().includes(term) ||
        faq.answer.toLowerCase().includes(term) ||
        faq.category.toLowerCase().includes(term)
      );
    }

    return true;
  });

  /* ---------- Actions ---------- */

  const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setError(null);

    if (ticket.subject.trim().length < 3) {
      setError("Please enter a subject for your ticket.");
      return;
    }

    if (ticket.message.trim().length < 10) {
      setError("Please describe your issue in a bit more detail.");
      return;
    }

    setSubmitting(true);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const res = await fetch("/api/auth/support/tickets", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(ticket),
      });

      if (!res.ok) {
        const json = await res.json().catch(() => ({}));
        throw new Error(json.message || "Failed to submit ticket");
      }

      setSubmitted(true);

      setTicket({
        subject: "",
        category: TICKET_CATEGORIES[0],
        priority: "normal",
        message: "",
      });
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to submit ticket"
      );
    } finally {
      setSubmitting(false);
    }
  };

  const updateTicket = <K extends keyof TicketForm>(
    field: K,
    value: TicketForm[K]
  ) => {
    setTicket((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  return (
    <div className="min-h-full space-y-7 pb-8 text-[#514239]">
      {/* ============================================================ */}
      {/* PAGE HEADER                                                   */}
      {/* ============================================================ */}

      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="h-1.5 w-7 rounded-full bg-[#B99A68]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#9B846D]">
              Help centre
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#49382F]">
            Support & assistance
          </h1>

          <p className="mt-1.5 text-sm text-[#938176]">
            Find answers, get help and keep your salon running smoothly.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-auto rounded-xl border border-[#E9DED2] bg-white px-4 py-2.5 shadow-sm">
          <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5EEE5]">
            <LifebuoyIcon className="h-4 w-4 text-[#9B7955]" />
          </span>

          <div>
            <p className="text-xs font-semibold text-[#57463A]">
              We&apos;re here to help
            </p>
            <p className="text-[10px] text-[#A29488]">
              Support centre
            </p>
          </div>
        </div>
      </div>

      {/* ============================================================ */}
      {/* CONTACT OPTIONS                                               */}
      {/* ============================================================ */}

      <section>
        <div className="mb-4">
          <h2 className="text-base font-bold text-[#574439]">
            Get in touch
          </h2>
          <p className="mt-1 text-xs text-[#A09286]">
            Choose the best way to reach our support team.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3">
          <ContactCard
            icon={ChatBubbleLeftRightIcon}
            title="Live chat"
            description="Chat with our support team"
            action="Coming soon"
            disabled
            accent="sage"
          />

          <ContactCard
            icon={EnvelopeIcon}
            title="Email support"
            description="support@krownbraids.com"
            action="Usually replies within 1 working day"
            href="mailto:support@krownbraids.com"
            accent="peach"
          />

          <ContactCard
            icon={PhoneIcon}
            title="Call our team"
            description="020 7946 0123"
            action="Mon–Fri, 9am–6pm (UK)"
            href="tel:02079460123"
            accent="gold"
          />
        </div>
      </section>

      {/* ============================================================ */}
      {/* MAIN CONTENT                                                  */}
      {/* ============================================================ */}

      <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">

        {/* ========================================================== */}
        {/* FAQ SECTION                                                 */}
        {/* ========================================================== */}

        <section className="xl:col-span-3 min-w-0 space-y-4">

          <div className="flex items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#574439]">
                Frequently asked questions
              </h2>
              <p className="mt-1 text-xs text-[#A09286]">
                Quick answers to common questions about your salon.
              </p>
            </div>

            <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full bg-[#F4EEE6] px-3 py-1.5 text-[10px] font-semibold text-[#927A60]">
              <BookOpenIcon className="h-3.5 w-3.5" />
              {FAQ_ITEMS.length} articles
            </span>
          </div>

          {/* Search */}

          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-4 w-4 text-[#AA9A8C]" />

            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search for answers..."
              className="w-full rounded-xl border border-[#E9DED2] bg-white py-3 pl-11 pr-4 text-sm text-[#574439] placeholder:text-[#B7AAA0] shadow-sm outline-none transition-all focus:border-[#B99A68] focus:ring-4 focus:ring-[#B99A68]/10"
            />

            {searchTerm && (
              <button
                type="button"
                onClick={() => setSearchTerm("")}
                className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md px-2 py-1 text-[11px] font-medium text-[#9B8067] hover:bg-[#F6F0E9]"
              >
                Clear
              </button>
            )}
          </div>

          {/* Category filters */}

          <div className="flex flex-wrap gap-2">
            {FAQ_CATEGORIES.map((category) => {
              const active = activeCategory === category;

              return (
                <button
                  key={category}
                  type="button"
                  onClick={() => setActiveCategory(category)}
                  className={`rounded-lg border px-3 py-2 text-xs font-semibold transition-all ${
                    active
                      ? "border-[#927653] bg-[#927653] text-white shadow-sm"
                      : "border-[#E9DED2] bg-white text-[#88776A] hover:border-[#CBB89E] hover:bg-[#FAF7F2]"
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {/* FAQ results count */}

          <div className="flex items-center justify-between pt-1">
            <p className="text-[11px] font-medium text-[#A09286]">
              {filteredFAQs.length}{" "}
              {filteredFAQs.length === 1 ? "answer" : "answers"} found
            </p>
          </div>

          {/* FAQ list */}

          {filteredFAQs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-[#DFD1C3] bg-[#FAF7F2] px-6 py-12 text-center">
              <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-2xl bg-white border border-[#EDE3D8]">
                <BookOpenIcon className="h-6 w-6 text-[#B39A7B]" />
              </div>

              <h3 className="text-sm font-bold text-[#604C3E]">
                No matching answers
              </h3>

              <p className="mt-2 text-xs leading-relaxed text-[#A09286]">
                We couldn&apos;t find anything matching your search. Try another
                keyword or send us a support ticket.
              </p>

              <button
                type="button"
                onClick={() => {
                  setSearchTerm("");
                  setActiveCategory("All");
                }}
                className="mt-4 text-xs font-bold text-[#987B56] hover:text-[#72583B]"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredFAQs.map((faq, index) => {
                const open = openFaq === faq.id;

                return (
                  <div
                    key={faq.id}
                    className={`overflow-hidden rounded-xl border bg-white transition-all duration-200 ${
                      open
                        ? "border-[#D8C6AD] shadow-md shadow-[#7A6247]/5"
                        : "border-[#EDE4DA] shadow-sm hover:border-[#D9C8B3]"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() => setOpenFaq(open ? null : faq.id)}
                      aria-expanded={open}
                      className="flex w-full items-center gap-3 p-4 text-left transition-colors hover:bg-[#FCFAF7]"
                    >
                      <span
                        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-bold ${
                          open
                            ? "bg-[#EDE3D6] text-[#806548]"
                            : "bg-[#F7F2EC] text-[#A18A70]"
                        }`}
                      >
                        {String(index + 1).padStart(2, "0")}
                      </span>

                      <div className="min-w-0 flex-1">
                        <span className="mb-1 block text-[9px] font-bold uppercase tracking-[0.13em] text-[#B08F65]">
                          {faq.category}
                        </span>

                        <span className="block text-sm font-semibold leading-relaxed text-[#574439]">
                          {faq.question}
                        </span>
                      </div>

                      <span
                        className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full transition-all ${
                          open
                            ? "bg-[#927653] text-white"
                            : "bg-[#F6F1EA] text-[#9C8976]"
                        }`}
                      >
                        {open ? (
                          <ChevronUpIcon className="h-4 w-4" />
                        ) : (
                          <ChevronDownIcon className="h-4 w-4" />
                        )}
                      </span>
                    </button>

                    {open && (
                      <div className="border-t border-[#F0E9E0] bg-[#FCFAF7] px-4 pb-4 pt-3">
                        <div className="ml-11">
                          <p className="text-[13px] leading-7 text-[#83756A]">
                            {faq.answer}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* ========================================================== */}
        {/* SUPPORT TICKET                                              */}
        {/* ========================================================== */}

        <aside className="xl:col-span-2 min-w-0">
          <div className="xl:sticky xl:top-24 space-y-4">

            <div className="overflow-hidden rounded-2xl border border-[#E9DED2] bg-white shadow-sm">

              {/* Ticket header */}

              <div className="border-b border-[#EEE5DA] bg-[#F8F4EE] px-5 py-5">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#E8DCCB] bg-white shadow-sm">
                    <LifebuoyIcon className="h-5 w-5 text-[#967750]" />
                  </div>

                  <div>
                    <h2 className="text-base font-bold text-[#554337]">
                      Support ticket
                    </h2>
                    <p className="mt-0.5 text-[11px] text-[#9B8A7B]">
                      We&apos;re ready to help you.
                    </p>
                  </div>
                </div>
              </div>

              <div className="p-5">

                {submitted ? (
                  /* Success state */

                  <div className="py-7 text-center">
                    <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-2xl border border-[#D6E3D5] bg-[#EFF5EE]">
                      <CheckCircleIcon className="h-8 w-8 text-[#68866C]" />
                    </div>

                    <h3 className="text-lg font-bold text-[#554337]">
                      Ticket submitted
                    </h3>

                    <p className="mx-auto mt-2 max-w-xs text-sm leading-6 text-[#938479]">
                      Your message has been sent successfully. Our team will
                      reply to your email within 1 working day.
                    </p>

                    <div className="mx-auto mt-5 flex max-w-xs items-center justify-center gap-2 rounded-xl bg-[#F5F7F1] px-3 py-3 text-xs text-[#71836D]">
                      <ClockIcon className="h-4 w-4 shrink-0" />
                      <span>Expected response: 1 working day</span>
                    </div>

                    <button
                      type="button"
                      onClick={() => {
                        setSubmitted(false);
                        setError(null);
                      }}
                      className="mt-6 rounded-xl bg-[#927653] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition-all hover:bg-[#7D6548]"
                    >
                      Submit another ticket
                    </button>
                  </div>
                ) : (
                  /* Ticket form */

                  <>
                    <p className="mb-5 text-xs leading-6 text-[#96877B]">
                      Tell us what&apos;s happening and we&apos;ll get back to you by
                      email.
                    </p>

                    <form onSubmit={handleSubmit} className="space-y-4">

                      {/* Subject */}

                      <div>
                        <label
                          htmlFor="ticket-subject"
                          className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#806E5E]"
                        >
                          Subject <span className="text-[#B87563]">*</span>
                        </label>

                        <input
                          id="ticket-subject"
                          type="text"
                          value={ticket.subject}
                          onChange={(e) =>
                            updateTicket("subject", e.target.value)
                          }
                          placeholder="Short summary of the issue"
                          maxLength={120}
                          required
                          className="w-full rounded-xl border border-[#E8DED3] bg-[#FDFCFB] px-3.5 py-3 text-sm text-[#574439] outline-none transition-all placeholder:text-[#B8ADA3] focus:border-[#B99A68] focus:ring-4 focus:ring-[#B99A68]/10"
                        />
                      </div>

                      {/* Category */}

                      <div>
                        <label
                          htmlFor="ticket-category"
                          className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#806E5E]"
                        >
                          Category
                        </label>

                        <select
                          id="ticket-category"
                          value={ticket.category}
                          onChange={(e) =>
                            updateTicket("category", e.target.value)
                          }
                          className="w-full rounded-xl border border-[#E8DED3] bg-[#FDFCFB] px-3.5 py-3 text-sm text-[#574439] outline-none transition-all focus:border-[#B99A68] focus:ring-4 focus:ring-[#B99A68]/10"
                        >
                          {TICKET_CATEGORIES.map((category) => (
                            <option
                              key={category}
                              value={category}
                              className="bg-white text-[#574439]"
                            >
                              {category}
                            </option>
                          ))}
                        </select>
                      </div>

                      {/* Priority */}

                      <div>
                        <label className="mb-2 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#806E5E]">
                          Priority
                        </label>

                        <div className="grid grid-cols-3 gap-2">
                          {(["low", "normal", "high"] as const).map(
                            (priority) => {
                              const active = ticket.priority === priority;

                              const activeClasses = {
                                low: "border-[#C9D8C8] bg-[#EFF5EE] text-[#68836A]",
                                normal:
                                  "border-[#E4D5BC] bg-[#F8F1E6] text-[#98794F]",
                                high: "border-[#E6C9C0] bg-[#FBF0ED] text-[#B16E60]",
                              };

                              return (
                                <button
                                  key={priority}
                                  type="button"
                                  onClick={() =>
                                    updateTicket("priority", priority)
                                  }
                                  aria-pressed={active}
                                  className={`rounded-lg border py-2.5 text-xs font-bold capitalize transition-all ${
                                    active
                                      ? activeClasses[priority]
                                      : "border-[#EAE2D9] bg-white text-[#A09286] hover:bg-[#FAF7F2]"
                                  }`}
                                >
                                  {priority}
                                </button>
                              );
                            }
                          )}
                        </div>
                      </div>

                      {/* Message */}

                      <div>
                        <label
                          htmlFor="ticket-message"
                          className="mb-1.5 block text-[10px] font-bold uppercase tracking-[0.13em] text-[#806E5E]"
                        >
                          Message <span className="text-[#B87563]">*</span>
                        </label>

                        <textarea
                          id="ticket-message"
                          value={ticket.message}
                          onChange={(e) =>
                            updateTicket("message", e.target.value)
                          }
                          placeholder="Please describe your issue in detail..."
                          rows={5}
                          maxLength={2000}
                          required
                          className="w-full resize-none rounded-xl border border-[#E8DED3] bg-[#FDFCFB] px-3.5 py-3 text-sm leading-6 text-[#574439] outline-none transition-all placeholder:text-[#B8ADA3] focus:border-[#B99A68] focus:ring-4 focus:ring-[#B99A68]/10"
                        />

                        <div className="mt-1.5 flex items-center justify-between">
                          <span className="text-[10px] text-[#B0A398]">
                            Minimum 10 characters
                          </span>

                          <span className="text-[10px] font-medium text-[#A09286]">
                            {ticket.message.length} / 2000
                          </span>
                        </div>
                      </div>

                      {/* Error */}

                      {error && (
                        <div className="flex items-start gap-2.5 rounded-xl border border-[#EBD0C8] bg-[#FCF2EF] p-3">
                          <ExclamationTriangleIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#B56E60]" />

                          <p className="text-xs leading-5 text-[#A15F53]">
                            {error}
                          </p>
                        </div>
                      )}

                      {/* Submit */}

                      <button
                        type="submit"
                        disabled={submitting}
                        className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#927653] px-4 py-3.5 text-sm font-bold text-white shadow-sm shadow-[#927653]/15 transition-all hover:bg-[#7D6548] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {submitting ? (
                          <>
                            <svg
                              className="h-4 w-4 animate-spin"
                              viewBox="0 0 24 24"
                              fill="none"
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
                                className="opacity-75"
                                fill="currentColor"
                                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                              />
                            </svg>
                            Sending ticket...
                          </>
                        ) : (
                          <>
                            <PaperAirplaneIcon className="h-4 w-4" />
                            Send support ticket
                          </>
                        )}
                      </button>

                      <p className="text-center text-[10px] leading-5 text-[#B0A398]">
                        Your message will be sent securely to our support team.
                      </p>
                    </form>
                  </>
                )}
              </div>
            </div>

            {/* ====================================================== */}
            {/* HELPFUL LINKS                                           */}
            {/* ====================================================== */}

            <div className="rounded-2xl border border-[#E9DED2] bg-white p-5 shadow-sm">
              <div className="mb-4 flex items-center gap-2.5">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F5EEE5]">
                  <BookOpenIcon className="h-4 w-4 text-[#987B56]" />
                </div>

                <div>
                  <h3 className="text-sm font-bold text-[#574439]">
                    Helpful resources
                  </h3>
                  <p className="text-[10px] text-[#A09286]">
                    Important information and policies
                  </p>
                </div>
              </div>

              <div className="space-y-1">
                {[
                  { label: "Terms of Service", href: "/terms" },
                  { label: "Privacy Policy", href: "/privacy" },
                  { label: "Cookie Policy", href: "/cookies" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="group flex items-center justify-between rounded-lg px-3 py-3 text-xs font-medium text-[#827265] transition-all hover:bg-[#F8F4EE] hover:text-[#755C40]"
                  >
                    <span>{link.label}</span>

                    <ArrowTopRightOnSquareIcon className="h-3.5 w-3.5 text-[#B5A798] transition-colors group-hover:text-[#987B56]" />
                  </Link>
                ))}
              </div>
            </div>

            {/* Small reassurance card */}

            <div className="flex items-start gap-3 rounded-xl border border-[#E6E8DD] bg-[#F3F5EF] p-4">
              <SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-[#829174]" />

              <div>
                <p className="text-xs font-bold text-[#63745B]">
                  We&apos;re happy to help
                </p>

                <p className="mt-1 text-[11px] leading-5 text-[#829078]">
                  Whether it&apos;s a booking question, payment issue or account
                  query, our team is here to support your business.
                </p>
              </div>
            </div>

          </div>
        </aside>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Contact card                                                        */
/* ------------------------------------------------------------------ */

function ContactCard({
  icon: Icon,
  title,
  description,
  action,
  href,
  disabled = false,
  accent,
}: {
  icon: IconComponent;
  title: string;
  description: string;
  action: string;
  href?: string;
  disabled?: boolean;
  accent: "sage" | "peach" | "gold";
}) {
  const accentStyles = {
    sage: {
      icon: "bg-[#EEF3EB] text-[#71876D]",
      label: "bg-[#EEF3EB] text-[#71876D]",
      border: "hover:border-[#C9D8C5]",
    },
    peach: {
      icon: "bg-[#FAEFE9] text-[#B47E69]",
      label: "bg-[#FAEFE9] text-[#A97864]",
      border: "hover:border-[#E6C9BA]",
    },
    gold: {
      icon: "bg-[#F7F1E5] text-[#A18455]",
      label: "bg-[#F7F1E5] text-[#96794D]",
      border: "hover:border-[#DFCFAD]",
    },
  };

  const styles = accentStyles[accent];

  const content = (
    <div
      className={`flex h-full items-start gap-3 rounded-2xl border border-[#E9DED2] bg-white p-4 shadow-sm transition-all duration-200 ${
        disabled
          ? "opacity-75"
          : `hover:-translate-y-0.5 hover:shadow-md ${styles.border}`
      }`}
    >
      <div
        className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl ${styles.icon}`}
      >
        <Icon className="h-5 w-5" />
      </div>

      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2">
          <h3 className="text-sm font-bold text-[#574439]">
            {title}
          </h3>

          {disabled && (
            <span className="rounded-full bg-[#F3EEE7] px-2 py-0.5 text-[9px] font-bold text-[#A18E78]">
              Soon
            </span>
          )}
        </div>

        <p className="mt-1 break-words text-xs font-medium text-[#817166]">
          {description}
        </p>

        <span
          className={`mt-2 inline-block rounded-md px-2 py-1 text-[9px] font-semibold ${styles.label}`}
        >
          {action}
        </span>
      </div>
    </div>
  );

  if (href && !disabled) {
    return (
      <a href={href} className="block h-full">
        {content}
      </a>
    );
  }

  return content;
}
