
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";

import {
  ArrowRightIcon,
  XMarkIcon,
  Bars3Icon,
  UsersIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  TruckIcon,
  CreditCardIcon,
  ChartBarIcon,
  ShieldCheckIcon,
  CheckBadgeIcon,
  BanknotesIcon,
  Squares2X2Icon,
  LockClosedIcon,
  PhoneIcon,
  GlobeAltIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* BRAND LOGO                                                          */
/* ------------------------------------------------------------------ */

function Logo({ className = "" }: { className?: string }) {
  return (
    <Image
      src="/assets/img/Krownbraids Crowned Beauty Logo.png"
      alt="KrownBraids Logo"
      width={180}
      height={60}
      className={`h-10 w-auto object-contain md:h-12 ${className}`}
      priority
    />
  );
}

/* ------------------------------------------------------------------ */
/* BUTTON                                                              */
/* ------------------------------------------------------------------ */

function Button({
  children,
  href,
  onClick,
  variant = "solid",
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  onClick?: () => void;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
}) {
  const base =
    "group relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-bold transition-all duration-300";

  const variants = {
    solid:
      "bg-[#9A6426] text-white shadow-lg shadow-[#9A6426]/15 hover:-translate-y-0.5 hover:bg-[#79501F] hover:shadow-xl",
    outline:
      "border border-[#D8C58F] bg-white/80 text-[#302719] backdrop-blur-lg hover:-translate-y-0.5 hover:border-[#9A6426] hover:bg-white hover:text-[#9A6426]",
    ghost:
      "text-[#74664F] hover:bg-[#F3E8C9] hover:text-[#9A6426]",
  };

  const content = (
    <span className="flex items-center gap-2">
      {children}
    </span>
  );

  if (href) {
    return (
      <Link
        href={href}
        className={`${base} ${variants[variant]} ${className}`}
      >
        {content}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={onClick}
      className={`${base} ${variants[variant]} ${className}`}
    >
      {content}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* SECTION LABEL                                                       */
/* ------------------------------------------------------------------ */

function SectionLabel({ children }: { children: React.ReactNode }) {
  return (
    <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.23em] text-[#9A6426]">
      {children}
    </p>
  );
}

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setMobileMenuOpen(false);
      }
    };

    const previousOverflow = document.body.style.overflow;

    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  const navigationLinks = [
    { href: "#platform", label: "Platform" },
    { href: "#marketplace", label: "Marketplace" },
    { href: "#features", label: "Features" },
    { href: "#pricing", label: "Pricing" },
    { href: "/contact", label: "Contact" },
  ];

  return (
    <div className="relative isolate min-h-screen w-full overflow-x-clip bg-[#E9D9A9] text-[#302719]">

      {/* ============================================================ */}
      {/* FULL PAGE ANIMATED BACKGROUND                                */}
      {/* ============================================================ */}

      <div className="pointer-events-none fixed inset-0 -z-20 overflow-hidden">
        <img
          src="/assets/img/Krownbraids%20Salon%20Braiding%20Moments%20(0.25x).gif"
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover object-center"
        />
      </div>

      {/* Champagne overlay */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-[#E9D9A9]/65" />

      {/* Soft luxury finish */}
      <div className="pointer-events-none fixed inset-0 -z-10 bg-white/10 backdrop-blur-[2px]" />

      {/* ============================================================ */}
      {/* NAVIGATION                                                    */}
      {/* ============================================================ */}

      <nav className="fixed inset-x-0 top-0 z-50 border-b border-white/60 bg-white/85 shadow-sm shadow-[#302719]/5 backdrop-blur-2xl">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex h-16 items-center justify-between md:h-20">

            <Link
              href="/"
              className="flex-shrink-0"
              aria-label="KrownBraids home"
            >
              <Logo />
            </Link>

            {/* Desktop navigation */}
            <div className="hidden items-center gap-7 lg:flex">
              {navigationLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-semibold text-[#74664F] transition-colors hover:text-[#9A6426]"
                >
                  {item.label}
                </a>
              ))}
            </div>

            {/* Desktop actions */}
            <div className="hidden items-center gap-3 md:flex">
              <Link
                href="/login"
                className="rounded-xl px-4 py-3 text-sm font-bold text-[#594B35] transition hover:bg-[#E9D9A9]/50 hover:text-[#9A6426]"
              >
                Sign In
              </Link>

              <Button href="/signup">
                Register Your Salon
                <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </Button>
            </div>

            {/* Mobile menu button */}
            <button
              onClick={() => setMobileMenuOpen(true)}
              className="rounded-xl border border-[#D8C58F]/70 bg-white/70 p-2.5 transition hover:bg-[#F3E8C9] md:hidden"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <Bars3Icon className="h-6 w-6 text-[#302719]" />
            </button>

          </div>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MOBILE MENU                                                   */}
      {/* ============================================================ */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[100] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >
          <div
            className="absolute inset-0 bg-[#302719]/50 backdrop-blur-sm"
            onClick={closeMobileMenu}
          />

          <div className="absolute right-0 top-0 flex h-full w-80 max-w-[88vw] flex-col border-l border-white/60 bg-[#FFFDF8]/95 p-6 shadow-2xl backdrop-blur-2xl">

            <div className="mb-10 flex items-center justify-between">
              <Logo />

              <button
                onClick={closeMobileMenu}
                className="rounded-xl p-2 transition hover:bg-[#F3E8C9]"
                aria-label="Close menu"
              >
                <XMarkIcon className="h-5 w-5 text-[#302719]" />
              </button>
            </div>

            <div className="mb-8 flex flex-col gap-2">
              {navigationLinks.map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="rounded-xl px-4 py-3.5 font-semibold text-[#74664F] transition hover:bg-[#F3E8C9] hover:text-[#9A6426]"
                >
                  {item.label}
                </a>
              ))}
            </div>

            <div className="mt-auto flex flex-col gap-3 border-t border-[#D8C58F]/70 pt-6">
              <Button
                href="/login"
                variant="outline"
                className="w-full justify-center"
              >
                Sign In
              </Button>

              <Button
                href="/signup"
                className="w-full justify-center"
              >
                Register Your Salon
                <ArrowRightIcon className="h-4 w-4" />
              </Button>
            </div>

          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MAIN CONTENT                                                  */}
      {/* ============================================================ */}

      <main className="pt-16 md:pt-20">

        {/* ========================================================== */}
        {/* HERO                                                        */}
        {/* ========================================================== */}

        <section className="relative flex min-h-[760px] items-center overflow-hidden px-4 pb-20 pt-24 md:min-h-[850px] md:pb-28 md:pt-28">

          {/* Hero-specific contrast */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#F3E8C9]/65 via-[#E9D9A9]/25 to-transparent" />

          <div className="relative mx-auto grid w-full max-w-7xl items-center gap-14 lg:grid-cols-[1.1fr_0.9fr] lg:gap-16">

            {/* Hero text */}
            <div className="relative z-10 rounded-[2rem] border border-white/70 bg-white/50 p-7 shadow-2xl shadow-[#302719]/10 backdrop-blur-xl sm:p-10 lg:border-transparent lg:bg-transparent lg:p-0 lg:shadow-none lg:backdrop-blur-none">

              <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-[#9A6426]/20 bg-white/80 px-4 py-2 text-xs font-extrabold uppercase tracking-[0.13em] text-[#79501F] shadow-sm backdrop-blur-lg">
                <span className="h-2 w-2 animate-pulse rounded-full bg-[#9A6426]" />
                Built for UK braiding and beauty salons
              </div>

              <h1 className="text-4xl font-extrabold leading-[1.08] tracking-[-0.045em] text-[#302719] sm:text-5xl md:text-6xl lg:text-[4.4rem]">
                Run your salon.

                <span className="mt-2 block text-[#9A6426]">
                  Book clients. Stock up.
                </span>
              </h1>

              <p className="mx-auto mt-7 max-w-xl text-base leading-8 text-[#594B35] md:text-lg lg:mx-0">
                KrownBraids gives you the tools to run your braiding or
                beauty business properly — bookings, client records, and
                a marketplace of vetted UK wholesalers. Start free for
                60 days.
              </p>

              <div className="mt-9 flex flex-col gap-4 sm:flex-row">
                <Button href="/signup" className="shadow-xl shadow-[#9A6426]/20">
                  Start Your Free Trial
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>

                <Button
                  href="/login"
                  variant="outline"
                  className="!border-white/80 !bg-white/75 !backdrop-blur-lg"
                >
                  Sign In
                </Button>
              </div>

              {/* Social proof */}
              <div className="mt-10 flex flex-wrap items-center gap-4">
                <div className="flex -space-x-3">
                  {["A", "M", "K", "S", "J"].map((letter, i) => (
                    <div
                      key={i}
                      className="flex h-10 w-10 items-center justify-center rounded-full border-2 border-white bg-[#F3E8C9] text-sm font-extrabold text-[#79501F] shadow-sm"
                    >
                      {letter}
                    </div>
                  ))}
                </div>

                <div>
                  <p className="text-sm font-bold text-[#302719]">
                    Your salon. Your business. One platform.
                  </p>
                  <p className="mt-1 text-xs text-[#594B35]">
                    60-day free trial · No card required · Cancel anytime
                  </p>
                </div>
              </div>

            </div>

            {/* Hero image */}
            <div className="relative mx-auto w-full max-w-md lg:ml-auto">

              <div className="absolute -inset-5 rotate-3 rounded-[2.5rem] border border-white/50 bg-white/25 shadow-xl backdrop-blur-md" />

              <div className="absolute -inset-2 -rotate-2 rounded-[2.2rem] bg-gradient-to-br from-[#D8C58F] to-[#9A6426]/30" />

              <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-[5px] border-white/80 shadow-2xl shadow-[#302719]/25">
                <Image
                  src="/assets/img/krown-image2.png"
                  alt="African woman with beautiful braids"
                  fill
                  priority
                  sizes="(max-width: 1024px) 90vw, 450px"
                  className="object-cover"
                />

                <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-[#302719]/85 via-[#302719]/25 to-transparent p-7 pt-24">
                  <p className="text-xs font-bold uppercase tracking-[0.2em] text-[#E9D9A9]">
                    KrownBraids
                  </p>
                  <p className="mt-2 text-2xl font-bold text-white">
                    Beauty meets business.
                  </p>
                </div>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* TRUST STRIP                                                 */}
        {/* ========================================================== */}

        <section className="border-y border-white/60 bg-white/70 px-4 py-9 shadow-sm backdrop-blur-xl">
          <div className="mx-auto max-w-7xl">

            <p className="mb-6 text-center text-[11px] font-extrabold uppercase tracking-[0.25em] text-[#9A6426]">
              Everything your salon needs
            </p>

            <div className="flex flex-wrap items-center justify-center gap-x-12 gap-y-5">
              {[
                "Online bookings",
                "Client records",
                "Supplier marketplace",
                "Service catalogue",
                "GDPR compliant",
              ].map((item) => (
                <span
                  key={item}
                  className="text-sm font-bold text-[#594B35]"
                >
                  {item}
                </span>
              ))}
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* PLATFORM                                                    */}
        {/* ========================================================== */}

        <section
          id="platform"
          className="scroll-mt-24 px-4 py-20 md:py-28"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-14 max-w-3xl md:mb-16">
              <SectionLabel>The platform</SectionLabel>

              <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.035em] text-[#302719] sm:text-4xl md:text-5xl">
                Three things every salon actually needs.
              </h2>

              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#594B35] lg:mx-0">
                No bloated feature list. Just the tools that save you hours
                each week and keep your business running smoothly.
              </p>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              {pillars.map((p, i) => {
                const Icon = p.icon;

                return (
                  <div
                    key={i}
                    className="group relative rounded-3xl border border-white/70 bg-white/80 p-8 shadow-xl shadow-[#302719]/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-2 hover:border-[#9A6426]/40 hover:bg-white/95 hover:shadow-2xl"
                  >

                    <div className="mb-7 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#D8C58F]/70 bg-gradient-to-br from-[#F3E8C9] to-[#E9D9A9] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-6 w-6 text-[#9A6426]" />
                    </div>

                    <p className="mb-2 text-[11px] font-extrabold uppercase tracking-[0.15em] text-[#9A6426]">
                      {p.kicker}
                    </p>

                    <h3 className="mb-3 text-xl font-extrabold text-[#302719]">
                      {p.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#74664F]">
                      {p.description}
                    </p>

                    <ul className="mt-7 space-y-3">
                      {p.points.map((pt, j) => (
                        <li
                          key={j}
                          className="flex items-start gap-2 text-sm text-[#594B35]"
                        >
                          <CheckBadgeIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#9A6426]" />
                          <span>{pt}</span>
                        </li>
                      ))}
                    </ul>

                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* MARKETPLACE                                                 */}
        {/* ========================================================== */}

        <section
          id="marketplace"
          className="scroll-mt-24 border-y border-white/60 bg-white/80 px-4 py-20 backdrop-blur-xl md:py-28"
        >
          <div className="mx-auto grid max-w-7xl items-center gap-12 lg:grid-cols-2 lg:gap-20">

            {/* Marketplace image */}
            <div className="relative order-2 mt-6 lg:order-1 lg:mt-0">

              <div className="absolute -inset-4 -rotate-3 rounded-[2rem] bg-gradient-to-br from-[#D8C58F] to-[#9A6426]/20" />

              <div className="relative mx-auto aspect-square w-full max-w-md overflow-hidden rounded-[1.75rem] border-[5px] border-white shadow-2xl shadow-[#302719]/15 lg:mr-auto">
                <Image
                  src="/assets/img/krown-image.png"
                  alt="Braiding process"
                  fill
                  className="object-cover"
                  sizes="(max-width: 1024px) 90vw, 450px"
                />
              </div>

            </div>

            {/* Marketplace text */}
            <div className="order-1 lg:order-2">

              <SectionLabel>Supplier marketplace</SectionLabel>

              <h2 className="text-3xl font-extrabold leading-tight tracking-[-0.035em] text-[#302719] sm:text-4xl md:text-5xl">
                Order supplies without leaving your dashboard.
              </h2>

              <p className="mt-5 max-w-lg text-base leading-relaxed text-[#74664F]">
                Browse vetted UK wholesalers, compare trade prices, and
                reorder your regular stock in a couple of clicks. Invoices
                land in the same place as your bookings.
              </p>

              <div className="mt-9 space-y-6">
                {marketplaceFeatures.map((f, i) => {
                  const Icon = f.icon;

                  return (
                    <div key={i} className="flex items-start gap-4">
                      <div className="flex h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl border border-[#D8C58F]/70 bg-[#F3E8C9]">
                        <Icon className="h-5 w-5 text-[#9A6426]" />
                      </div>

                      <div>
                        <p className="text-sm font-extrabold text-[#302719]">
                          {f.title}
                        </p>

                        <p className="mt-1 text-sm leading-relaxed text-[#74664F]">
                          {f.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="mt-9">
                <Button href="/signup" variant="outline">
                  Browse the marketplace
                  <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </Button>
              </div>

            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* FEATURES                                                    */}
        {/* ========================================================== */}

        <section
          id="features"
          className="scroll-mt-24 px-4 py-20 md:py-28"
        >
          <div className="mx-auto max-w-7xl">

            <div className="mb-14 max-w-3xl md:mb-16">
              <SectionLabel>Built into every account</SectionLabel>

              <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-[#302719] sm:text-4xl md:text-5xl">
                Small details that add up.
              </h2>

              <p className="mt-5 max-w-2xl text-base leading-relaxed text-[#594B35]">
                Everything is designed to help you spend less time
                managing your salon and more time doing what you do best.
              </p>
            </div>

            <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {features.map((feature, i) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={i}
                    className="group rounded-3xl border border-white/70 bg-white/80 p-7 shadow-lg shadow-[#302719]/5 backdrop-blur-xl transition-all duration-300 hover:-translate-y-1 hover:border-[#9A6426]/40 hover:bg-white/95 hover:shadow-xl"
                  >

                    <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl border border-[#D8C58F]/70 bg-gradient-to-br from-[#F3E8C9] to-[#E9D9A9] transition-transform duration-300 group-hover:scale-105">
                      <Icon className="h-5 w-5 text-[#9A6426]" />
                    </div>

                    <h3 className="mb-2 text-base font-extrabold text-[#302719]">
                      {feature.title}
                    </h3>

                    <p className="text-sm leading-relaxed text-[#74664F]">
                      {feature.description}
                    </p>

                  </div>
                );
              })}
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* PRICING                                                     */}
        {/* ========================================================== */}

        <section
          id="pricing"
          className="scroll-mt-24 border-y border-white/60 bg-[#F8F3E7]/90 px-4 py-20 backdrop-blur-xl md:py-28"
        >
          <div className="mx-auto max-w-5xl">

            <div className="mb-12 text-center">
              <SectionLabel>Pricing</SectionLabel>

              <h2 className="text-3xl font-extrabold tracking-[-0.035em] text-[#302719] sm:text-4xl md:text-5xl">
                Simple pricing. No surprises.
              </h2>

              <p className="mx-auto mt-4 max-w-xl text-base leading-relaxed text-[#74664F]">
                Start with a 60-day free trial. Upgrade when your salon
                is ready.
              </p>
            </div>

            <div className="relative overflow-hidden rounded-[2rem] border border-[#D8C58F]/80 bg-gradient-to-br from-[#F3E8C9]/95 via-[#E9D9A9]/90 to-[#D8C58F]/70 shadow-2xl shadow-[#302719]/10">

              {/* Decorative shapes */}
              <div className="pointer-events-none absolute -right-20 -top-20 h-72 w-72 rounded-full bg-white/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-24 -left-20 h-72 w-72 rounded-full bg-[#9A6426]/10 blur-3xl" />

              <div className="relative p-7 md:p-14">
                <div className="grid items-center gap-12 md:grid-cols-2">

                  {/* Pricing introduction */}
                  <div>
                    <SectionLabel>Your salon journey starts here</SectionLabel>

                    <h2 className="text-3xl font-extrabold leading-tight tracking-tight text-[#302719] sm:text-4xl">
                      Start free. Upgrade when you&apos;re ready.
                    </h2>

                    <p className="mt-5 text-sm leading-relaxed text-[#74664F] md:text-base">
                      Every salon starts with a 60-day free trial.
                      No card required. Upgrade to a paid plan whenever
                      you&apos;re ready to grow.
                    </p>

                    <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                      <Button href="/signup">
                        Start Free Trial
                        <ArrowRightIcon className="h-4 w-4" />
                      </Button>

                      <Button href="/contact" variant="outline">
                        Talk to us
                      </Button>
                    </div>
                  </div>

                  {/* Pricing card */}
                  <div className="rounded-3xl border border-white/90 bg-white/90 p-7 shadow-2xl shadow-[#302719]/10 backdrop-blur-xl sm:p-8">

                    <div className="flex items-center justify-between gap-3">
                      <p className="text-xs font-extrabold uppercase tracking-wider text-[#74664F]">
                        Introductory offer
                      </p>

                      <span className="rounded-full bg-[#F3E8C9] px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider text-[#79501F]">
                        Free trial
                      </span>
                    </div>

                    <div className="mt-5">
                      <p className="text-4xl font-extrabold text-[#302719]">
                        Free
                        <span className="text-base font-semibold text-[#74664F]">
                          {" "}for 60 days
                        </span>
                      </p>

                      <p className="mt-3 text-sm font-medium text-[#74664F]">
                        Then from £19.99/month. Cancel anytime.
                      </p>
                    </div>

                    <div className="my-7 border-t border-[#D8C58F]/70" />

                    <p className="mb-5 text-sm font-extrabold text-[#302719]">
                      Everything you need:
                    </p>

                    <ul className="space-y-4">
                      {[
                        "Online bookings & calendar",
                        "Client records & notes",
                        "Revenue analytics",
                        "Supplier marketplace access",
                        "Priority support",
                      ].map((item, i) => (
                        <li
                          key={i}
                          className="flex items-start gap-3 text-sm font-medium text-[#594B35]"
                        >
                          <CheckBadgeIcon className="h-5 w-5 flex-shrink-0 text-[#9A6426]" />
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>

                    <Button
                      href="/signup"
                      className="mt-8 w-full justify-center"
                    >
                      Get Started
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>

                  </div>
                </div>
              </div>
            </div>

          </div>
        </section>

        {/* ========================================================== */}
        {/* FINAL CTA                                                   */}
        {/* ========================================================== */}

        <section
          id="contact"
          className="scroll-mt-24 px-4 py-20 md:py-28"
        >
          <div className="mx-auto max-w-6xl">

            <div className="relative overflow-hidden rounded-[2rem] border border-white/10 bg-[#302719] p-8 text-center shadow-2xl shadow-[#302719]/20 md:p-20">

              {/* Decorative background */}
              <div className="pointer-events-none absolute -right-20 -top-20 h-80 w-80 rounded-full bg-[#9A6426]/30 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-20 h-80 w-80 rounded-full bg-[#9A6426]/20 blur-3xl" />

              <div className="relative z-10">

                <div className="mx-auto mb-7 flex h-16 w-16 items-center justify-center rounded-2xl border border-white/15 bg-white/10">
                  <ShieldCheckIcon className="h-8 w-8 text-[#E9D9A9]" />
                </div>

                <p className="mb-4 text-xs font-extrabold uppercase tracking-[0.23em] text-[#E9D9A9]">
                  Your salon. Your next chapter.
                </p>

                <h2 className="mx-auto max-w-3xl text-3xl font-extrabold leading-tight tracking-[-0.035em] text-white sm:text-4xl md:text-5xl">
                  Ready to run your salon properly?
                </h2>

                <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-white/70 md:text-lg">
                  Set up your account in under five minutes. 60 days free,
                  no card required. Cancel anytime.
                </p>

                <div className="mt-9 flex flex-col justify-center gap-4 sm:flex-row">
                  <Button
                    href="/signup"
                    className="bg-[#9A6426] text-white shadow-xl shadow-black/10 hover:bg-[#79501F]"
                  >
                    Register Your Salon
                    <ArrowRightIcon className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                  </Button>

                  <Button
                    href="/login"
                    variant="outline"
                    className="!border-white/25 !bg-white/10 !text-white hover:!border-white/40 hover:!bg-white/15"
                  >
                    Sign In
                  </Button>
                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-bold uppercase tracking-wider text-white/60">
                  <span>60-day free trial</span>
                  <span className="h-1 w-1 rounded-full bg-[#9A6426]" />
                  <span>UK GDPR compliant</span>
                  <span className="h-1 w-1 rounded-full bg-[#9A6426]" />
                  <span>Cancel anytime</span>
                </div>

              </div>
            </div>

          </div>
        </section>

      </main>

      {/* ============================================================ */}
      {/* FOOTER                                                        */}
      {/* ============================================================ */}

      <footer className="border-t border-white/60 bg-white/85 px-4 py-14 backdrop-blur-2xl">

        <div className="mx-auto max-w-7xl">

          <div className="grid grid-cols-2 gap-10 md:grid-cols-5">

            {/* Brand */}
            <div className="col-span-2 md:col-span-1">
              <Link href="/" aria-label="KrownBraids home">
                <Logo />
              </Link>

              <p className="mt-5 max-w-xs text-sm leading-relaxed text-[#74664F]">
                The operating system for UK braiding and beauty salons —
                bookings, clients, and suppliers in one place.
              </p>
            </div>

            {/* Platform */}
            <div>
              <h4 className="mb-5 text-sm font-extrabold text-[#302719]">
                Platform
              </h4>

              <ul className="space-y-3 text-sm font-medium text-[#74664F]">
                <li>
                  <Link href="/#platform" className="transition-colors hover:text-[#9A6426]">
                    Platform Overview
                  </Link>
                </li>

                <li>
                  <Link href="/#features" className="transition-colors hover:text-[#9A6426]">
                    Features
                  </Link>
                </li>

                <li>
                  <Link href="/#pricing" className="transition-colors hover:text-[#9A6426]">
                    Pricing
                  </Link>
                </li>
              </ul>
            </div>

            {/* Marketplace */}
            <div>
              <h4 className="mb-5 text-sm font-extrabold text-[#302719]">
                Marketplace
              </h4>

              <ul className="space-y-3 text-sm font-medium text-[#74664F]">
                <li>
                  <Link href="/#marketplace" className="transition-colors hover:text-[#9A6426]">
                    Browse Suppliers
                  </Link>
                </li>

                <li>
                  <Link href="/#contact" className="transition-colors hover:text-[#9A6426]">
                    Supplier Enquiries
                  </Link>
                </li>
              </ul>
            </div>

            {/* Company */}
            <div>
              <h4 className="mb-5 text-sm font-extrabold text-[#302719]">
                Company
              </h4>

              <ul className="space-y-3 text-sm font-medium text-[#74664F]">
                <li>
                  <Link href="/#platform" className="transition-colors hover:text-[#9A6426]">
                    About KrownBraids
                  </Link>
                </li>

                <li>
                  <Link href="/contact" className="transition-colors hover:text-[#9A6426]">
                    Get in Touch
                  </Link>
                </li>

                <li>
                  <Link href="/signup" className="transition-colors hover:text-[#9A6426]">
                    Register Your Salon
                  </Link>
                </li>

                <li>
                  <Link href="/login" className="transition-colors hover:text-[#9A6426]">
                    Sign In
                  </Link>
                </li>
              </ul>
            </div>

            {/* Legal */}
            <div>
              <h4 className="mb-5 text-sm font-extrabold text-[#302719]">
                Legal
              </h4>

              <ul className="space-y-3 text-sm font-medium text-[#74664F]">
                <li>
                  <Link href="/terms" className="transition-colors hover:text-[#9A6426]">
                    Terms & Conditions
                  </Link>
                </li>

                <li>
                  <Link href="/privacy" className="transition-colors hover:text-[#9A6426]">
                    Privacy Policy
                  </Link>
                </li>
              </ul>
            </div>

          </div>

          {/* Copyright */}
          <div className="mt-14 flex flex-col items-center justify-between gap-4 border-t border-[#D8C58F]/60 pt-8 md:flex-row">

            <p className="text-xs font-medium text-[#74664F]">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>

            <p className="text-xs font-medium text-[#74664F]">
              Made in the UK 🇬🇧
            </p>

          </div>

        </div>
      </footer>

    </div>
  );
}

/* ------------------------------------------------------------------ */
/* PLATFORM DATA                                                       */
/* ------------------------------------------------------------------ */

const pillars = [
  {
    icon: CalendarDaysIcon,
    kicker: "Bookings",
    title: "Your diary, organised",
    description:
      "Clients book themselves in, you approve what suits you. Reminders and rescheduling all handled.",
    points: [
      "Online booking that fits your rota",
      "Reminders that cut no-shows",
      "Colour-coded by service",
    ],
  },
  {
    icon: UsersIcon,
    kicker: "Clients",
    title: "Every client, remembered",
    description:
      "Notes, formulas, allergies, preferred stylists and visit history — searchable in seconds.",
    points: [
      "Client profiles with private notes",
      "Rebooking prompts after visits",
      "GDPR-compliant data storage",
    ],
  },
  {
    icon: ShoppingBagIcon,
    kicker: "Suppliers",
    title: "Stock up without leaving",
    description:
      "Order hair, products and tools directly from vetted UK wholesalers at trade prices.",
    points: [
      "Compare prices across suppliers",
      "Reorder your regular stock in one tap",
      "All invoices in a single account",
    ],
  },
];

/* ------------------------------------------------------------------ */
/* MARKETPLACE DATA                                                    */
/* ------------------------------------------------------------------ */

const marketplaceFeatures = [
  {
    icon: ShieldCheckIcon,
    title: "Verified UK wholesalers",
    description:
      "Every supplier is vetted before listing. No dropshippers, no fakes.",
  },
  {
    icon: BanknotesIcon,
    title: "Trade prices, not retail",
    description:
      "Wholesale pricing unlocked for approved salons — no minimum orders.",
  },
  {
    icon: TruckIcon,
    title: "Track orders in the app",
    description:
      "Delivery updates and invoices appear alongside your bookings.",
  },
  {
    icon: LockClosedIcon,
    title: "Secure payments",
    description:
      "Funds are held securely and released to the supplier once your order is confirmed as received.",
  },
];

/* ------------------------------------------------------------------ */
/* FEATURES DATA                                                       */
/* ------------------------------------------------------------------ */

const features = [
  {
    icon: CalendarDaysIcon,
    title: "Smart diary",
    description:
      "Day and week views. Colour-coded by service so your day is easy to read at a glance.",
  },
  {
    icon: CreditCardIcon,
    title: "Client records",
    description:
      "Notes, contact details, and booking history — searchable in seconds.",
  },
  {
    icon: ChartBarIcon,
    title: "Reports that matter",
    description:
      "Revenue, retention, best-selling services — export to CSV whenever you need.",
  },
  {
    icon: PhoneIcon,
    title: "Client reminders",
    description:
      "Email confirmations sent automatically before each appointment.",
  },
  {
    icon: Squares2X2Icon,
    title: "Service catalogue",
    description:
      "List your services with pricing and duration — clients book themselves in.",
  },
  {
    icon: ShoppingBagIcon,
    title: "Supplier orders",
    description:
      "Buy hair, products and tools from the built-in UK marketplace.",
  },
  {
    icon: ShieldCheckIcon,
    title: "UK GDPR compliant",
    description:
      "Client data hosted in the UK. Full export on request. No lock-in.",
  },
  {
    icon: GlobeAltIcon,
    title: "Built for UK salons",
    description:
      "Pricing in pounds, UK support hours, and product designed around how UK salons actually work.",
  },
];
