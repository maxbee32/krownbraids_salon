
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
/* DESIGN SYSTEM                                                       */
/* ------------------------------------------------------------------ */

const theme = {
  background: "#E9D9A9",
  surface: "#FFFFFF",
  text: "#302719",
  muted: "#74664F",
  accent: "#9A6426",
  accentHover: "#79501F",
  border: "#D8C58F",
};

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
      className={`object-contain w-auto h-10 md:h-12 ${className}`}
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
    "relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all duration-200 group";

  const variants = {
    solid:
      "bg-[#9A6426] text-white hover:bg-[#79501F] hover:shadow-lg hover:shadow-[#9A6426]/15",
    outline:
      "border border-[#D8C58F] bg-white text-[#302719] hover:border-[#9A6426] hover:text-[#9A6426]",
    ghost:
      "text-[#74664F] hover:text-[#9A6426] hover:bg-[#F3E8C9]",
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
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function LandingPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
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

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#E9D9A9] text-[#302719]">

      {/* ============================================================ */}
      {/* NAVIGATION                                                   */}
      {/* ============================================================ */}

      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-[#D8C58F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

          <div className="flex justify-between items-center h-16 md:h-20">

            <Link
              href="/"
              className="flex-shrink-0"
              aria-label="KrownBraids home"
            >
              <Logo />
            </Link>

            {/* Desktop navigation */}

            <div className="hidden md:flex items-center gap-8">

              {[
                { href: "#platform", label: "Platform" },
                { href: "#marketplace", label: "Marketplace" },
                { href: "#pricing", label: "Pricing" },
                { href: "#contact", label: "Contact" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-[#74664F] hover:text-[#9A6426] transition-colors"
                >
                  {item.label}
                </a>
              ))}

            </div>

            {/* Desktop actions */}

            <div className="hidden md:flex items-center gap-4">

              <Link
                href="/login"
                className="text-sm font-semibold text-[#74664F] hover:text-[#9A6426] transition-colors px-4 py-2"
              >
                Sign In
              </Link>

              <Button href="/signup">
                Register Salon
                <ArrowRightIcon className="w-4 h-4" />
              </Button>

            </div>

            {/* Mobile menu button */}

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[#F3E8C9] transition-colors"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <Bars3Icon className="w-6 h-6 text-[#302719]" />
            </button>

          </div>
        </div>
      </nav>

      {/* ============================================================ */}
      {/* MOBILE MENU                                                  */}
      {/* ============================================================ */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[100] md:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Mobile navigation"
        >

          <div
            className="absolute inset-0 bg-[#302719]/40 backdrop-blur-sm"
            onClick={closeMobileMenu}
          />

          <div className="absolute right-0 top-0 h-full w-80 max-w-[85vw] bg-white border-l border-[#D8C58F] p-6 shadow-2xl">

            <div className="flex justify-between items-center mb-10">

              <Logo />

              <button
                onClick={closeMobileMenu}
                className="p-2 hover:bg-[#F3E8C9] rounded-lg"
                aria-label="Close menu"
              >
                <XMarkIcon className="w-5 h-5 text-[#302719]" />
              </button>

            </div>

            <div className="flex flex-col gap-2 mb-8">

              {[
                { href: "#platform", label: "Platform" },
                { href: "#marketplace", label: "Marketplace" },
                { href: "#pricing", label: "Pricing" },
                { href: "#contact", label: "Contact" },
              ].map((item) => (
                <a
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="text-[#74664F] font-medium hover:text-[#9A6426] hover:bg-[#F3E8C9] rounded-xl px-4 py-3 transition-colors"
                >
                  {item.label}
                </a>
              ))}

            </div>

            <div className="flex flex-col gap-3 pt-6 border-t border-[#D8C58F]">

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
                Register Salon
                <ArrowRightIcon className="w-4 h-4" />
              </Button>

            </div>

          </div>
        </div>
      )}

      {/* ============================================================ */}
      {/* MAIN CONTENT                                                 */}
      {/* ============================================================ */}

      <main className="pt-20">

        {/* ========================================================== */}
        {/* HERO                                                       */}
        {/* ========================================================== */}

        <section className="relative pt-16 md:pt-24 pb-20 md:pb-28 px-4">

          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Hero text */}

            <div className="text-center lg:text-left order-1">

              <div className="inline-flex items-center gap-2 bg-white border border-[#D8C58F] text-[#9A6426] px-4 py-2 rounded-full text-xs font-bold tracking-wide uppercase mb-7">

                <span className="w-2 h-2 rounded-full bg-[#9A6426]" />

                Built for UK braiding and beauty salons

              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.2rem] font-extrabold text-[#302719] leading-[1.08] tracking-[-0.04em]">

                Run your salon.

                <span className="block text-[#9A6426] mt-1">
                  Book clients. Stock up.
                </span>

              </h1>

              <p className="mt-7 text-base md:text-lg text-[#74664F] max-w-lg mx-auto lg:mx-0 leading-relaxed">

                KrownBraids gives you the tools to run your braiding or
                beauty business properly — bookings, client records, and
                a marketplace of vetted UK wholesalers. Start free for
                60 days.

              </p>

              {/* Actions */}

              <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">

                <Button href="/signup">
                  Start Free Trial
                  <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                </Button>

                <Button href="/login" variant="outline">
                  Sign In
                </Button>

              </div>

              {/* Social proof */}

              <div className="mt-12 flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 text-left">

                <div className="flex -space-x-3">

                  {["A", "M", "K", "S", "J"].map((letter, i) => (
                    <div
                      key={i}
                      className="w-10 h-10 rounded-full bg-[#E1CEA0] border-2 border-[#E9D9A9] flex items-center justify-center text-[#79501F] text-sm font-bold shadow-sm"
                    >
                      {letter}
                    </div>
                  ))}

                </div>

                <div>

                  <p className="text-sm font-bold text-[#302719]">
                    Join salon owners using KrownBraids
                  </p>

                  <p className="text-xs text-[#74664F] mt-1">
                    60-day free trial · No card required · Cancel anytime
                  </p>

                </div>

              </div>

            </div>

            {/* Hero image - ORIGINAL IMAGE PRESERVED */}

            <div className="order-2 relative mt-6 lg:mt-0">

              <div className="relative w-full aspect-[4/5] max-w-md mx-auto lg:ml-auto">

                <div className="absolute -inset-3 bg-[#D9C58F] rounded-[2rem] rotate-3" />

                <div className="relative h-full w-full rounded-[1.75rem] overflow-hidden shadow-2xl shadow-[#302719]/10">

                  <Image
                    src="/assets/img/krown-image2.png"
                    alt="African woman with beautiful braids"
                    fill
                    className="object-cover"
                    priority
                    sizes="(max-width: 1024px) 90vw, 450px"
                  />

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================================== */}
        {/* TRUST STRIP                                                */}
        {/* ========================================================== */}

        <section className="py-9 px-4 bg-white border-y border-[#D8C58F]">

          <div className="max-w-7xl mx-auto">

            <p className="text-center text-[11px] font-bold text-[#74664F] mb-5 tracking-[0.2em] uppercase">
              Everything in one place
            </p>

            <div className="flex flex-wrap justify-center items-center gap-x-10 gap-y-4">

              {[
                "Online bookings",
                "Client records",
                "Supplier marketplace",
                "Service catalogue",
                "GDPR compliant",
              ].map((item, i) => (
                <span
                  key={i}
                  className="text-sm font-semibold text-[#594B35]"
                >
                  {item}
                </span>
              ))}

            </div>

          </div>

        </section>

        {/* ========================================================== */}
        {/* PLATFORM                                                   */}
        {/* ========================================================== */}

        <section
          id="platform"
          className="scroll-mt-24 py-20 md:py-28 px-4"
        >

          <div className="max-w-7xl mx-auto">

            <div className="max-w-3xl mb-14 md:mb-16 text-center lg:text-left">

              <p className="text-xs font-bold tracking-[0.2em] text-[#9A6426] uppercase mb-4">
                The platform
              </p>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#302719] tracking-[-0.035em] leading-tight">
                Three things every salon actually needs.
              </h2>

              <p className="mt-5 text-base text-[#74664F] max-w-2xl mx-auto lg:mx-0 leading-relaxed">
                No bloated feature list. Just the tools that save you hours
                each week and keep your business running smoothly.
              </p>

            </div>

            <div className="grid md:grid-cols-3 gap-6">

              {pillars.map((p, i) => {
                const Icon = p.icon;

                return (
                  <div
                    key={i}
                    className="group relative bg-white border border-[#D8C58F] p-8 rounded-2xl transition-all duration-300 hover:-translate-y-1 hover:shadow-xl hover:shadow-[#302719]/5 hover:border-[#9A6426]/40"
                  >

                    <div className="w-12 h-12 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center mb-7">
                      <Icon className="w-6 h-6 text-[#9A6426]" />
                    </div>

                    <p className="text-[11px] font-bold tracking-[0.15em] uppercase mb-2 text-[#9A6426]">
                      {p.kicker}
                    </p>

                    <h3 className="text-xl font-bold text-[#302719] mb-3">
                      {p.title}
                    </h3>

                    <p className="text-sm text-[#74664F] leading-relaxed">
                      {p.description}
                    </p>

                    <ul className="mt-7 space-y-3">

                      {p.points.map((pt, j) => (
                        <li
                          key={j}
                          className="flex items-start gap-2 text-sm text-[#594B35]"
                        >
                          <CheckBadgeIcon className="w-5 h-5 text-[#9A6426] mt-0.5 flex-shrink-0" />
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
        {/* MARKETPLACE                                                */}
        {/* ========================================================== */}

        <section
          id="marketplace"
          className="scroll-mt-24 py-20 md:py-28 px-4 bg-white border-y border-[#D8C58F]"
        >

          <div className="max-w-7xl mx-auto grid lg:grid-cols-2 gap-12 lg:gap-20 items-center">

            {/* Marketplace image - ORIGINAL IMAGE PRESERVED */}

            <div className="relative order-2 lg:order-1 mt-6 lg:mt-0">

              <div className="relative w-full aspect-square max-w-md mx-auto lg:mr-auto">

                <div className="absolute -inset-3 bg-[#D8CFAE] rounded-[2rem] -rotate-3" />

                <div className="relative h-full w-full rounded-[1.75rem] overflow-hidden shadow-xl shadow-[#302719]/10">

                  <Image
                    src="/assets/img/krown-image.png"
                    alt="Braiding process"
                    fill
                    className="object-cover"
                    sizes="(max-width: 1024px) 90vw, 450px"
                  />

                </div>

              </div>

            </div>

            {/* Marketplace text */}

            <div className="order-1 lg:order-2">

              <p className="text-xs font-bold tracking-[0.2em] text-[#9A6426] uppercase mb-4">
                Supplier marketplace
              </p>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#302719] tracking-[-0.035em] leading-tight">
                Order supplies without leaving your dashboard.
              </h2>

              <p className="mt-5 text-base text-[#74664F] max-w-lg leading-relaxed">
                Browse vetted UK wholesalers, compare trade prices, and
                reorder your regular stock in a couple of clicks. Invoices
                land in the same place as your bookings.
              </p>

              <div className="mt-9 space-y-6">

                {marketplaceFeatures.map((f, i) => {
                  const Icon = f.icon;

                  return (
                    <div key={i} className="flex items-start gap-4">

                      <div className="w-11 h-11 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center flex-shrink-0">
                        <Icon className="w-5 h-5 text-[#9A6426]" />
                      </div>

                      <div>

                        <p className="text-sm font-bold text-[#302719]">
                          {f.title}
                        </p>

                        <p className="text-sm text-[#74664F] mt-1 leading-relaxed">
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
                  <ArrowRightIcon className="w-4 h-4" />
                </Button>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================================== */}
        {/* FEATURES                                                   */}
        {/* ========================================================== */}

        <section className="py-20 md:py-28 px-4">

          <div className="max-w-7xl mx-auto">

            <div className="max-w-3xl mb-14 md:mb-16 text-center lg:text-left">

              <p className="text-xs font-bold tracking-[0.2em] text-[#9A6426] uppercase mb-4">
                Built into every account
              </p>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#302719] tracking-[-0.035em] leading-tight">
                Small details that add up.
              </h2>

            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">

              {features.map((feature, i) => {
                const Icon = feature.icon;

                return (
                  <div
                    key={i}
                    className="group bg-white p-7 rounded-2xl border border-[#D8C58F] hover:border-[#9A6426]/40 hover:shadow-lg hover:shadow-[#302719]/5 transition-all duration-300"
                  >

                    <div className="w-11 h-11 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center mb-5 group-hover:bg-[#E9D9A9] group-hover:border-[#9A6426]/20 transition-colors">

                      <Icon className="w-5 h-5 text-[#9A6426]" />

                    </div>

                    <h3 className="text-base font-bold text-[#302719] mb-2">
                      {feature.title}
                    </h3>

                    <p className="text-sm text-[#74664F] leading-relaxed">
                      {feature.description}
                    </p>

                  </div>
                );
              })}

            </div>

          </div>

        </section>

        {/* ========================================================== */}
        {/* PRICING                                                    */}
        {/* ========================================================== */}

        <section
          id="pricing"
          className="scroll-mt-24 py-20 md:py-28 px-4 bg-white border-y border-[#D8C58F]"
        >

          <div className="max-w-5xl mx-auto">

            <div className="text-center mb-12">

              <p className="text-xs font-bold tracking-[0.2em] text-[#9A6426] uppercase mb-4">
                Pricing
              </p>

              <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-[#302719] tracking-[-0.035em]">
                Simple pricing. No surprises.
              </h2>

              <p className="mt-4 text-[#74664F] text-base max-w-xl mx-auto">
                Start with a 60-day free trial. Upgrade when your salon
                is ready.
              </p>

            </div>

            <div className="relative bg-[#E9D9A9] border border-[#D8C58F] rounded-3xl overflow-hidden">

              <div className="p-8 md:p-14">

                <div className="grid md:grid-cols-2 gap-12 items-center">

                  <div>

                    <p className="text-xs font-bold tracking-[0.2em] text-[#9A6426] uppercase mb-4">
                      Your salon journey starts here
                    </p>

                    <h2 className="text-3xl sm:text-4xl font-extrabold text-[#302719] tracking-tight leading-tight">
                      Start free. Upgrade when you&apos;re ready.
                    </h2>

                    <p className="mt-5 text-sm md:text-base text-[#74664F] leading-relaxed">
                      Every salon starts with a 60-day free trial.
                      No card required. Upgrade to a paid plan whenever
                      you&apos;re ready to grow.
                    </p>

                    <div className="mt-8 flex flex-col sm:flex-row gap-3">

                      <Button href="/signup">
                        Start Free Trial
                        <ArrowRightIcon className="w-4 h-4" />
                      </Button>

                      <Button href="/contact" variant="outline">
                        Talk to us
                      </Button>

                    </div>

                  </div>

                  {/* Pricing card */}

                  <div className="rounded-2xl border border-[#D8C58F] bg-white p-8 shadow-sm">

                    <div className="flex items-center justify-between">

                      <p className="text-xs font-bold text-[#74664F] uppercase tracking-wider">
                        Introductory offer
                      </p>

                      <span className="px-3 py-1 rounded-full bg-[#F3E8C9] text-[#79501F] text-[10px] font-bold uppercase tracking-wider">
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

                      <p className="text-sm font-medium text-[#74664F] mt-3">
                        Then from £19.99/month. Cancel anytime.
                      </p>

                    </div>

                    <div className="my-7 border-t border-[#D8C58F]" />

                    <p className="text-sm font-bold text-[#302719] mb-5">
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

                          <CheckBadgeIcon className="w-5 h-5 text-[#9A6426] flex-shrink-0" />

                          <span>{item}</span>

                        </li>
                      ))}

                    </ul>

                    <Button
                      href="/signup"
                      className="w-full mt-8 justify-center"
                    >
                      Get Started
                      <ArrowRightIcon className="w-4 h-4" />
                    </Button>

                  </div>

                </div>

              </div>

            </div>

          </div>

        </section>

        {/* ========================================================== */}
        {/* CONTACT / FINAL CTA                                        */}
        {/* ========================================================== */}

        <section
          id="contact"
          className="scroll-mt-24 py-20 md:py-28 px-4"
        >

          <div className="max-w-6xl mx-auto">

            <div className="relative bg-[#302719] rounded-3xl p-10 md:p-20 text-center overflow-hidden">

              {/* Decorative elements */}

              <div className="absolute top-0 right-0 w-80 h-80 bg-[#9A6426]/25 rounded-full blur-3xl" />

              <div className="absolute bottom-0 left-0 w-80 h-80 bg-[#9A6426]/15 rounded-full blur-3xl" />

              <div className="relative z-10">

                <div className="w-16 h-16 rounded-2xl bg-white/10 border border-white/10 flex items-center justify-center mx-auto mb-7">

                  <ShieldCheckIcon className="w-8 h-8 text-[#E9D9A9]" />

                </div>

                <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold text-white tracking-[-0.035em] leading-tight max-w-3xl mx-auto">

                  Ready to run your salon properly?

                </h2>

                <p className="mt-5 text-base md:text-lg text-white/70 max-w-2xl mx-auto leading-relaxed">

                  Set up your account in under five minutes. 60 days free,
                  no card required. Cancel anytime.

                </p>

                <div className="mt-9 flex flex-col sm:flex-row gap-4 justify-center">

                  <Button
                    href="/signup"
                    className="bg-[#9A6426] text-white hover:bg-[#79501F] shadow-lg shadow-black/10"
                  >
                    Register Your Salon
                    <ArrowRightIcon className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
                  </Button>

                  <Button
                    href="/login"
                    variant="outline"
                    className="!bg-white/10 !border-white/20 !text-white hover:!bg-white/15 hover:!border-white/40"
                  >
                    Sign In
                  </Button>

                </div>

                <div className="mt-10 flex flex-wrap items-center justify-center gap-x-6 gap-y-3 text-xs font-bold text-white/60 uppercase tracking-wider">

                  <span>60-day free trial</span>

                  <span className="w-1 h-1 rounded-full bg-[#9A6426]" />

                  <span>UK GDPR compliant</span>

                  <span className="w-1 h-1 rounded-full bg-[#9A6426]" />

                  <span>Cancel anytime</span>

                </div>

              </div>

            </div>

          </div>

        </section>

      </main>

      {/* ============================================================ */}
      {/* FOOTER                                                       */}
      {/* ============================================================ */}

      <footer className="border-t border-[#D8C58F] bg-white py-14 px-4">

        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-2 md:grid-cols-5 gap-10">

            {/* Brand */}

            <div className="col-span-2 md:col-span-1">

              <Logo />

              <p className="mt-5 text-[#74664F] text-sm leading-relaxed max-w-xs">
                The operating system for UK braiding and beauty salons —
                bookings, clients, and suppliers in one place.
              </p>

            </div>

            {/* Platform */}

            <div>

              <h4 className="font-bold mb-5 text-sm text-[#302719]">
                Platform
              </h4>

              <ul className="space-y-3 text-[#74664F] text-sm font-medium">

                <li>
                  <a href="#platform" className="hover:text-[#9A6426] transition-colors">
                    Bookings
                  </a>
                </li>

                <li>
                  <a href="#platform" className="hover:text-[#9A6426] transition-colors">
                    Client CRM
                  </a>
                </li>

                <li>
                  <a href="#platform" className="hover:text-[#9A6426] transition-colors">
                    Services
                  </a>
                </li>

                <li>
                  <a href="#platform" className="hover:text-[#9A6426] transition-colors">
                    Reporting
                  </a>
                </li>

              </ul>

            </div>

            {/* Marketplace */}

            <div>

              <h4 className="font-bold mb-5 text-sm text-[#302719]">
                Marketplace
              </h4>

              <ul className="space-y-3 text-[#74664F] text-sm font-medium">

                <li>
                  <a href="#marketplace" className="hover:text-[#9A6426] transition-colors">
                    Browse suppliers
                  </a>
                </li>

                <li>
                  <a href="#marketplace" className="hover:text-[#9A6426] transition-colors">
                    Trade pricing
                  </a>
                </li>

                <li>
                  <a href="#contact" className="hover:text-[#9A6426] transition-colors">
                    Become a supplier
                  </a>
                </li>

              </ul>

            </div>

            {/* Company */}

            <div>

              <h4 className="font-bold mb-5 text-sm text-[#302719]">
                Company
              </h4>

              <ul className="space-y-3 text-[#74664F] text-sm font-medium">

                <li>
                  <a href="#contact" className="hover:text-[#9A6426] transition-colors">
                    About
                  </a>
                </li>

                <li>
                  <a href="#contact" className="hover:text-[#9A6426] transition-colors">
                    Contact
                  </a>
                </li>

              </ul>

            </div>

            {/* Legal */}

            <div>

              <h4 className="font-bold mb-5 text-sm text-[#302719]">
                Legal
              </h4>

              <ul className="space-y-3 text-[#74664F] text-sm font-medium">

                <li>
                  <Link href="/terms" className="hover:text-[#9A6426] transition-colors">
                    Terms
                  </Link>
                </li>

                <li>
                  <Link href="/privacy" className="hover:text-[#9A6426] transition-colors">
                    Privacy
                  </Link>
                </li>

                <li>
                  <Link href="/cookies" className="hover:text-[#9A6426] transition-colors">
                    Cookies
                  </Link>
                </li>

              </ul>

            </div>

          </div>

          {/* Copyright */}

          <div className="mt-14 pt-8 border-t border-[#D8C58F] flex flex-col md:flex-row justify-between items-center gap-4">

            <p className="text-[#74664F] text-xs font-medium">
              © {new Date().getFullYear()} KrownBraids. All rights reserved.
            </p>

            <p className="text-[#74664F] text-xs font-medium">
              Made in the UK 🇬🇧
            </p>

          </div>

        </div>

      </footer>

    </div>
  );
}

/* ------------------------------------------------------------------ */
/* DATA                                                                */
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
