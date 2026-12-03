
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  ArrowRightIcon,
  XMarkIcon,
  Bars3Icon,
  ShieldCheckIcon,
  DocumentTextIcon,
  LockClosedIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  CalendarDaysIcon,
  EyeIcon,
  GlobeAltIcon,
  EnvelopeIcon,
  TrashIcon,
  CircleStackIcon,
  ClipboardDocumentCheckIcon,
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
  variant = "solid",
  className = "",
}: {
  children: React.ReactNode;
  href?: string;
  variant?: "solid" | "outline" | "ghost";
  className?: string;
}) {
  const base =
    "relative inline-flex items-center justify-center gap-2 rounded-xl px-6 py-3.5 text-sm font-semibold transition-all duration-200";

  const variants = {
    solid:
      "bg-[#9A6426] text-white hover:bg-[#79501F] hover:shadow-lg",
    outline:
      "border border-[#D8C58F] bg-white text-[#302719] hover:border-[#9A6426] hover:text-[#9A6426]",
    ghost:
      "text-[#74664F] hover:text-[#9A6426] hover:bg-[#F3E8C9]",
  };

  const content = (
    <span className="flex items-center gap-2">{children}</span>
  );

  if (href) {
    return (
      <Link href={href} className={`${base} ${variants[variant]} ${className}`}>
        {content}
      </Link>
    );
  }

  return (
    <button type="button" className={`${base} ${variants[variant]} ${className}`}>
      {content}
    </button>
  );
}

/* ------------------------------------------------------------------ */
/* PRIVACY POLICY SECTIONS                                             */
/* ------------------------------------------------------------------ */

const sections = [
  {
    id: "introduction",
    number: "01",
    title: "Introduction",
    icon: DocumentTextIcon,
    content: [
      {
        heading: "About this Privacy Policy",
        text: "This Privacy Policy explains how KrownBraids collects, uses, stores and protects personal information when you visit our website, create an account or use our salon management platform and supplier marketplace.",
      },
      {
        heading: "Who this policy applies to",
        text: "This policy applies to salon owners, salon staff, customers, suppliers, website visitors and other individuals who interact with KrownBraids.",
      },
      {
        heading: "Our commitment",
        text: "We are committed to handling personal information responsibly, transparently and in accordance with applicable data protection legislation, including the UK General Data Protection Regulation (UK GDPR) and the Data Protection Act 2018.",
      },
    ],
  },
  {
    id: "information-collected",
    number: "02",
    title: "Information we collect",
    icon: CircleStackIcon,
    content: [
      {
        heading: "Account information",
        text: "When you register, we may collect your name, email address, telephone number, password credentials, business name, business address and account role.",
      },
      {
        heading: "Salon and business information",
        text: "Salon owners and authorised staff may provide business details, service descriptions, appointment availability, pricing, operating hours and other information needed to manage their salon.",
      },
      {
        heading: "Customer and appointment information",
        text: "When salons use KrownBraids to manage appointments and client relationships, information may include customer names, contact details, appointment dates, requested services and relevant booking notes.",
      },
      {
        heading: "Marketplace information",
        text: "When using the supplier marketplace, we may process order details, delivery information, transaction references, product selections and communications relating to purchases.",
      },
      {
        heading: "Technical information",
        text: "We may collect technical information such as IP address, browser type, device information, operating system, access times, pages visited and usage activity to help maintain and improve our platform.",
      },
      {
        heading: "Communications",
        text: "If you contact us, we may retain the information you provide, including your email address, message content and any supporting information you choose to share.",
      },
    ],
  },
  {
    id: "how-we-use",
    number: "03",
    title: "How we use your information",
    icon: EyeIcon,
    content: [
      {
        heading: "Providing our services",
        text: "We use personal information to create and manage accounts, operate salon management features, process bookings, support customer relationships and make marketplace functionality available.",
      },
      {
        heading: "Account administration",
        text: "We use account information to authenticate users, manage permissions, provide account support and communicate important service-related updates.",
      },
      {
        heading: "Payments and subscriptions",
        text: "Where applicable, information is used to manage subscription billing, payment confirmations, order records and transaction-related support.",
      },
      {
        heading: "Platform improvement",
        text: "We may use technical and usage information to understand how our platform is used, troubleshoot issues, improve performance and develop new features.",
      },
      {
        heading: "Security and fraud prevention",
        text: "We may process relevant information to detect suspicious activity, protect accounts, investigate misuse and maintain the security of our services.",
      },
      {
        heading: "Legal obligations",
        text: "We may process or retain information where necessary to comply with applicable laws, respond to lawful requests or establish, exercise or defend legal claims.",
      },
    ],
  },
  {
    id: "lawful-basis",
    number: "04",
    title: "Lawful basis for processing",
    icon: ClipboardDocumentCheckIcon,
    content: [
      {
        heading: "Contractual necessity",
        text: "We process certain information because it is necessary to provide the services you request, manage your account or fulfil our agreement with you.",
      },
      {
        heading: "Legitimate interests",
        text: "We may process information where necessary for legitimate business interests, such as improving our platform, protecting our systems and providing customer support. We consider and balance these interests against your rights.",
      },
      {
        heading: "Legal obligations",
        text: "Some information may need to be processed or retained to meet legal, regulatory, accounting or reporting requirements.",
      },
      {
        heading: "Consent",
        text: "Where consent is required, such as for certain optional marketing communications or non-essential cookies, we will ask for your permission. You can withdraw consent at any time.",
      },
    ],
  },
  {
    id: "sharing",
    number: "05",
    title: "How we share information",
    icon: UserGroupIcon,
    content: [
      {
        heading: "Service providers",
        text: "We may share relevant information with trusted service providers who help us operate KrownBraids, including hosting providers, email services, payment processors, analytics providers and technical support providers.",
      },
      {
        heading: "Salons and their customers",
        text: "Information submitted as part of a salon booking or client management process may be accessible to the relevant salon and its authorised staff so they can manage appointments and provide services.",
      },
      {
        heading: "Suppliers",
        text: "Where you place an order through the marketplace, relevant information may be shared with the supplier to process, fulfil and deliver that order.",
      },
      {
        heading: "Legal and regulatory purposes",
        text: "We may disclose information where required by law, by a competent authority or where disclosure is reasonably necessary to protect our rights, users or the public.",
      },
      {
        heading: "No sale of personal information",
        text: "We do not sell personal information to third parties. Where information is shared, it is for purposes such as delivering our services, operating the platform or meeting legal obligations.",
      },
    ],
  },
  {
    id: "salon-data",
    number: "06",
    title: "Salon and customer data",
    icon: CalendarDaysIcon,
    content: [
      {
        heading: "Information entered by salons",
        text: "Salon owners and authorised staff may enter customer information into KrownBraids to manage bookings, appointments and client relationships.",
      },
      {
        heading: "Salon responsibilities",
        text: "Where a salon determines why and how its customers' personal information is collected and used, the salon may act as the data controller and KrownBraids may process that information on its behalf as a data processor.",
      },
      {
        heading: "Appropriate use",
        text: "Salons are responsible for ensuring they have a valid lawful basis to collect and use customer information, provide appropriate privacy information and only enter information that is necessary for their business activities.",
      },
      {
        heading: "Access to customer records",
        text: "Customer information should only be accessed by authorised individuals for legitimate business purposes. Salons are responsible for managing staff access appropriately.",
      },
    ],
  },
  {
    id: "payments",
    number: "07",
    title: "Payments and transactions",
    icon: ShoppingBagIcon,
    content: [
      {
        heading: "Payment information",
        text: "Where payments are made through KrownBraids, relevant transaction information may be processed to facilitate payment, confirm transactions and support order or subscription administration.",
      },
      {
        heading: "Payment providers",
        text: "Payments may be handled by third-party payment providers. Their own privacy policies and terms may also apply to the processing of payment information.",
      },
      {
        heading: "Payment card details",
        text: "Where payment processing is provided by an external payment provider, payment card information may be collected and processed directly by that provider rather than stored by KrownBraids.",
      },
      {
        heading: "Transaction records",
        text: "We may retain transaction references, payment status, amounts and related records where necessary for account administration, customer support, accounting and legal compliance.",
      },
    ],
  },
  {
    id: "cookies",
    number: "08",
    title: "Cookies and similar technologies",
    icon: ShieldCheckIcon,
    content: [
      {
        heading: "What are cookies?",
        text: "Cookies are small files stored on your device when you visit a website. Similar technologies may also be used to remember preferences, support website functionality and understand how visitors use our services.",
      },
      {
        heading: "How we use cookies",
        text: "KrownBraids may use essential cookies to support core website functionality, authentication, security and user preferences. Where applicable, analytics or other non-essential cookies may also be used.",
      },
      {
        heading: "Managing cookies",
        text: "You can manage cookies through your browser settings. Where required, we will seek consent before using non-essential cookies or similar technologies.",
      },
      {
        heading: "Further information",
        text: "For more information about the cookies we use and how to manage your preferences, please read our Cookies Policy.",
        link: "/cookies",
        linkText: "Read our Cookies Policy",
      },
    ],
  },
  {
    id: "data-retention",
    number: "09",
    title: "Data retention",
    icon: TrashIcon,
    content: [
      {
        heading: "How long we keep information",
        text: "We retain personal information only for as long as reasonably necessary for the purposes for which it was collected, including providing our services, maintaining business records and meeting legal obligations.",
      },
      {
        heading: "Account closure",
        text: "When an account is closed, we will take appropriate steps to delete or anonymise personal information that is no longer required, subject to applicable legal, contractual and operational requirements.",
      },
      {
        heading: "Legal and financial records",
        text: "Certain transaction, accounting, security and dispute-related records may need to be retained for longer periods where required by law or necessary to establish, exercise or defend legal claims.",
      },
    ],
  },
  {
    id: "security",
    number: "10",
    title: "How we protect your information",
    icon: LockClosedIcon,
    content: [
      {
        heading: "Security measures",
        text: "We use appropriate technical and organisational measures designed to protect personal information against unauthorised access, accidental loss, alteration, disclosure or destruction.",
      },
      {
        heading: "Access controls",
        text: "Access to personal information is intended to be limited to authorised individuals and service providers who need it to perform their responsibilities.",
      },
      {
        heading: "Your role in security",
        text: "You should use a strong password, keep your login credentials confidential and notify us promptly if you suspect that your account has been compromised.",
      },
      {
        heading: "Important information",
        text: "No internet-based service or method of electronic storage can be guaranteed to be completely secure. We therefore cannot promise absolute security, but we work to protect the information entrusted to us.",
      },
    ],
  },
  {
    id: "international",
    number: "11",
    title: "International data transfers",
    icon: GlobeAltIcon,
    content: [
      {
        heading: "Where information is processed",
        text: "KrownBraids and its service providers may process or store personal information in the United Kingdom or other countries, depending on the services and infrastructure used.",
      },
      {
        heading: "International safeguards",
        text: "Where personal information is transferred outside the UK, we will take steps required by applicable data protection law to ensure appropriate safeguards are in place.",
      },
    ],
  },
  {
    id: "your-rights",
    number: "12",
    title: "Your privacy rights",
    icon: ShieldCheckIcon,
    content: [
      {
        heading: "Right of access",
        text: "You may have the right to request a copy of the personal information we hold about you.",
      },
      {
        heading: "Right to rectification",
        text: "You may ask us to correct personal information that is inaccurate or incomplete.",
      },
      {
        heading: "Right to erasure",
        text: "In certain circumstances, you may request that we delete your personal information.",
      },
      {
        heading: "Right to restrict or object",
        text: "You may have the right to request restrictions on certain processing activities or object to processing based on legitimate interests.",
      },
      {
        heading: "Right to data portability",
        text: "In certain circumstances, you may request that personal information you provided to us be supplied in a structured, commonly used and machine-readable format.",
      },
      {
        heading: "Withdrawing consent",
        text: "Where we rely on your consent, you may withdraw it at any time. This does not affect the lawfulness of processing carried out before consent was withdrawn.",
      },
      {
        heading: "Making a request",
        text: "To exercise your rights, please contact us using the contact details provided below. We may need to verify your identity before responding. Some rights are subject to legal conditions and exemptions.",
      },
    ],
  },
  {
    id: "children",
    number: "13",
    title: "Children's privacy",
    icon: UserGroupIcon,
    content: [
      {
        heading: "Intended audience",
        text: "KrownBraids is a business platform intended for adults, including salon owners, staff and suppliers. Our business accounts are not designed for children.",
      },
      {
        heading: "Information about minors",
        text: "If a salon enters information about a customer who is under 18, the salon is responsible for ensuring that it has an appropriate lawful basis and complies with applicable requirements when collecting and using that information.",
      },
    ],
  },
  {
    id: "third-party",
    number: "14",
    title: "Third-party websites and services",
    icon: GlobeAltIcon,
    content: [
      {
        heading: "External services",
        text: "Our website or platform may contain links to third-party websites, applications or services. These services operate independently and may have their own privacy policies.",
      },
      {
        heading: "Third-party responsibility",
        text: "We are not responsible for the privacy practices or content of third-party websites or services. We encourage you to review their privacy information before providing personal information.",
      },
    ],
  },
  {
    id: "changes",
    number: "15",
    title: "Changes to this Privacy Policy",
    icon: DocumentTextIcon,
    content: [
      {
        heading: "Policy updates",
        text: "We may update this Privacy Policy from time to time to reflect changes in our platform, business practices, technology or legal requirements.",
      },
      {
        heading: "Notification",
        text: "Where appropriate, we will notify users of significant changes through our website, platform or registered contact details.",
      },
      {
        heading: "Reviewing the policy",
        text: "The latest version of this Privacy Policy will be made available on this page. Please review it periodically to stay informed about how we handle personal information.",
      },
    ],
  },
  {
    id: "contact",
    number: "16",
    title: "Contact us",
    icon: EnvelopeIcon,
    content: [
      {
        heading: "Privacy enquiries",
        text: "If you have questions about this Privacy Policy, how we process personal information or wish to exercise your data protection rights, please contact the KrownBraids team.",
      },
      {
        heading: "Data protection concerns",
        text: "If you are unhappy with how we have handled your personal information, you can also raise a concern with the UK Information Commissioner's Office (ICO).",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function PrivacyPage() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [activeSection, setActiveSection] = useState("introduction");

  useEffect(() => {
    if (!mobileMenuOpen) return;

    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMobileMenuOpen(false);
    };

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    document.addEventListener("keydown", onKey);

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener("keydown", onKey);
    };
  }, [mobileMenuOpen]);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        const visibleSections = entries
          .filter((entry) => entry.isIntersecting)
          .sort(
            (a, b) =>
              a.boundingClientRect.top - b.boundingClientRect.top
          );

        if (visibleSections.length > 0) {
          setActiveSection(visibleSections[0].target.id);
        }
      },
      {
        rootMargin: "-20% 0px -65% 0px",
        threshold: 0,
      }
    );

    sections.forEach((section) => {
      const element = document.getElementById(section.id);
      if (element) observer.observe(element);
    });

    return () => observer.disconnect();
  }, []);

  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#E9D9A9] text-[#302719]">

      {/* NAVIGATION */}

      <nav className="fixed top-0 left-0 right-0 z-50 bg-white/95 backdrop-blur-xl border-b border-[#D8C58F]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16 md:h-20">

            <Link href="/" aria-label="KrownBraids home">
              <Logo />
            </Link>

            <div className="hidden md:flex items-center gap-8">
              {[
                { href: "/#platform", label: "Platform" },
                { href: "/#marketplace", label: "Marketplace" },
                { href: "/#pricing", label: "Pricing" },
                { href: "/#contact", label: "Contact" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  className="text-sm font-medium text-[#74664F] hover:text-[#9A6426] transition-colors"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="hidden md:flex items-center gap-4">
              <Link
                href="/login"
                className="text-sm font-semibold text-[#74664F] hover:text-[#9A6426] px-4 py-2"
              >
                Sign In
              </Link>

              <Button href="/signup">
                Register Salon
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </div>

            <button
              onClick={() => setMobileMenuOpen(true)}
              className="md:hidden p-2 rounded-lg hover:bg-[#F3E8C9]"
              aria-label="Open menu"
              aria-expanded={mobileMenuOpen}
            >
              <Bars3Icon className="w-6 h-6" />
            </button>

          </div>
        </div>
      </nav>

      {/* MOBILE MENU */}

      {mobileMenuOpen && (
        <div
          className="fixed inset-0 z-[100] md:hidden"
          role="dialog"
          aria-modal="true"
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
                <XMarkIcon className="w-5 h-5" />
              </button>
            </div>

            <div className="flex flex-col gap-2 mb-8">
              {[
                { href: "/#platform", label: "Platform" },
                { href: "/#marketplace", label: "Marketplace" },
                { href: "/#pricing", label: "Pricing" },
                { href: "/#contact", label: "Contact" },
              ].map((item) => (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={closeMobileMenu}
                  className="text-[#74664F] font-medium hover:text-[#9A6426] hover:bg-[#F3E8C9] rounded-xl px-4 py-3"
                >
                  {item.label}
                </Link>
              ))}
            </div>

            <div className="flex flex-col gap-3 pt-6 border-t border-[#D8C58F]">
              <Button href="/login" variant="outline" className="w-full">
                Sign In
              </Button>
              <Button href="/signup" className="w-full">
                Register Salon
                <ArrowRightIcon className="w-4 h-4" />
              </Button>
            </div>

          </div>
        </div>
      )}

      <main className="pt-20">

        {/* HERO */}

        <section className="relative pt-16 md:pt-24 pb-16 px-4">
          <div className="max-w-7xl mx-auto">

            <div className="max-w-3xl">

              <div className="inline-flex items-center gap-2 bg-white border border-[#D8C58F] text-[#9A6426] px-4 py-2 rounded-full text-xs font-bold tracking-wide uppercase mb-7">
                <ShieldCheckIcon className="w-4 h-4" />
                Privacy and data protection
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#302719] leading-[1.08] tracking-[-0.04em]">
                Your privacy.
                <span className="block text-[#9A6426] mt-1">
                  Our responsibility.
                </span>
              </h1>

              <p className="mt-7 text-base md:text-lg text-[#74664F] max-w-2xl leading-relaxed">
                We believe your information deserves care and transparency.
                Learn what information KrownBraids collects, how we use it
                and the choices available to you.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#74664F]">
                <span className="flex items-center gap-2">
                  <LockClosedIcon className="w-4 h-4 text-[#9A6426]" />
                  Data protection
                </span>
                <span className="w-1 h-1 rounded-full bg-[#9A6426]" />
                <span>Last updated: 27 November 2026</span>
              </div>

            </div>

          </div>
        </section>

        {/* TRUST STRIP */}

        <section className="py-7 px-4 bg-white border-y border-[#D8C58F]">
          <div className="max-w-7xl mx-auto flex flex-wrap justify-center items-center gap-x-12 gap-y-4">
            {[
              "Responsible data use",
              "Information security",
              "Transparency",
              "Your privacy rights",
            ].map((item) => (
              <span
                key={item}
                className="text-sm font-semibold text-[#594B35]"
              >
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* PRIVACY CONTENT */}

        <section className="py-16 md:py-24 px-4">
          <div className="max-w-7xl mx-auto grid lg:grid-cols-[280px_1fr] gap-10 lg:gap-16 items-start">

            {/* SIDEBAR */}

            <aside className="lg:sticky lg:top-28">

              <div className="bg-white border border-[#D8C58F] rounded-2xl p-6 shadow-sm">

                <p className="text-xs font-bold tracking-[0.18em] uppercase text-[#9A6426] mb-5">
                  On this page
                </p>

                <nav className="space-y-1">
                  {sections.map((section) => (
                    <a
                      key={section.id}
                      href={`#${section.id}`}
                      onClick={() => setActiveSection(section.id)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                        activeSection === section.id
                          ? "bg-[#F3E8C9] text-[#9A6426]"
                          : "text-[#74664F] hover:bg-[#FAF5E8] hover:text-[#9A6426]"
                      }`}
                    >
                      <span className="text-[10px] font-bold opacity-60">
                        {section.number}
                      </span>
                      {section.title}
                    </a>
                  ))}
                </nav>

                <div className="mt-7 pt-6 border-t border-[#D8C58F]">
                  <p className="text-sm font-bold text-[#302719]">
                    Have a question?
                  </p>
                  <p className="text-xs text-[#74664F] mt-2 leading-relaxed">
                    Contact our team about your personal information or
                    privacy concerns.
                  </p>
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 mt-4 text-sm font-bold text-[#9A6426] hover:text-[#79501F]"
                  >
                    Contact support
                    <ArrowRightIcon className="w-4 h-4" />
                  </Link>
                </div>

              </div>

            </aside>

            {/* MAIN PRIVACY CONTENT */}

            <div className="space-y-6">

              {/* INTRODUCTION CARD */}

              <div className="bg-white border border-[#D8C58F] rounded-2xl p-7 md:p-9">

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center shrink-0">
                    <ShieldCheckIcon className="w-6 h-6 text-[#9A6426]" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#302719]">
                      Your information matters
                    </h2>
                    <p className="text-sm text-[#74664F] mt-2 leading-relaxed">
                      KrownBraids uses information to provide the tools
                      that help salons manage their businesses and connect
                      with customers and suppliers. This policy explains
                      how that information is handled.
                    </p>
                  </div>
                </div>

              </div>

              {sections.map((section) => {
                const Icon = section.icon;

                return (
                  <section
                    key={section.id}
                    id={section.id}
                    className="scroll-mt-28 bg-white border border-[#D8C58F] rounded-2xl p-7 md:p-9 transition-all hover:border-[#9A6426]/40"
                  >

                    <div className="flex items-start gap-4 mb-8">

                      <div className="w-12 h-12 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center shrink-0">
                        <Icon className="w-6 h-6 text-[#9A6426]" />
                      </div>

                      <div>
                        <p className="text-[11px] font-bold tracking-[0.15em] uppercase text-[#9A6426] mb-1">
                          Section {section.number}
                        </p>

                        <h2 className="text-xl md:text-2xl font-extrabold text-[#302719] tracking-tight">
                          {section.title}
                        </h2>
                      </div>

                    </div>

                    <div className="space-y-7 pl-0 md:pl-16">

                      {section.content.map((item, index) => (
                        <div key={index}>

                          <h3 className="text-sm font-bold text-[#302719] mb-2">
                            {item.heading}
                          </h3>

                          <p className="text-sm text-[#74664F] leading-[1.9]">
                            {item.text}
                          </p>

                          {"link" in item && item.link && (
                            <Link
                              href={item.link}
                              className="inline-flex items-center gap-2 mt-3 text-sm font-bold text-[#9A6426] hover:text-[#79501F]"
                            >
                              {item.linkText}
                              <ArrowRightIcon className="w-4 h-4" />
                            </Link>
                          )}

                        </div>
                      ))}

                      {section.id === "contact" && (
                        <div className="mt-6 p-5 rounded-xl bg-[#FAF5E8] border border-[#D8C58F]">
                          <p className="text-xs font-bold uppercase tracking-wider text-[#9A6426] mb-2">
                            Contact information
                          </p>
                          <p className="text-sm text-[#74664F] leading-relaxed">
                            Please use our contact page to submit a privacy
                            enquiry. We will provide the appropriate contact
                            details and instructions for your request.
                          </p>
                          <Link
                            href="/contact"
                            className="inline-flex items-center gap-2 mt-4 text-sm font-bold text-[#9A6426] hover:text-[#79501F]"
                          >
                            Contact KrownBraids
                            <ArrowRightIcon className="w-4 h-4" />
                          </Link>
                        </div>
                      )}

                    </div>

                  </section>
                );
              })}

              {/* FINAL NOTE */}

              <div className="bg-[#302719] rounded-2xl p-8 md:p-10 relative overflow-hidden">

                <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#9A6426]/20 rounded-full blur-3xl" />

                <div className="relative z-10">

                  <LockClosedIcon className="w-10 h-10 text-[#E9D9A9] mb-5" />

                  <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                    Your privacy is important to us.
                  </h2>

                  <p className="mt-4 text-sm text-white/70 max-w-xl leading-relaxed">
                    If you have questions about how your information is
                    collected, used or protected, our team is here to help.
                  </p>

                  <div className="mt-7">
                    <Button
                      href="/contact"
                      className="!bg-[#9A6426] !text-white hover:!bg-[#79501F]"
                    >
                      Contact our team
                      <ArrowRightIcon className="w-4 h-4" />
                    </Button>
                  </div>

                </div>
              </div>

            </div>
          </div>
        </section>

      </main>

      {/* FOOTER */}

      <footer className="border-t border-[#D8C58F] bg-white py-14 px-4">
        <div className="max-w-7xl mx-auto">

          <div className="grid grid-cols-2 md:grid-cols-5 gap-10">

            <div className="col-span-2 md:col-span-1">
              <Logo />
              <p className="mt-5 text-[#74664F] text-sm leading-relaxed max-w-xs">
                The operating system for UK braiding and beauty salons —
                bookings, clients, and suppliers in one place.
              </p>
            </div>

            <div>
              <h4 className="font-bold mb-5 text-sm text-[#302719]">Platform</h4>
              <ul className="space-y-3 text-[#74664F] text-sm font-medium">
                <li><Link href="/#platform" className="hover:text-[#9A6426]">Bookings</Link></li>
                <li><Link href="/#platform" className="hover:text-[#9A6426]">Client CRM</Link></li>
                <li><Link href="/#platform" className="hover:text-[#9A6426]">Services</Link></li>
                <li><Link href="/#platform" className="hover:text-[#9A6426]">Reporting</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-5 text-sm text-[#302719]">Marketplace</h4>
              <ul className="space-y-3 text-[#74664F] text-sm font-medium">
                <li><Link href="/#marketplace" className="hover:text-[#9A6426]">Browse suppliers</Link></li>
                <li><Link href="/#marketplace" className="hover:text-[#9A6426]">Trade pricing</Link></li>
                <li><Link href="/contact" className="hover:text-[#9A6426]">Become a supplier</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-5 text-sm text-[#302719]">Company</h4>
              <ul className="space-y-3 text-[#74664F] text-sm font-medium">
                <li><Link href="/#contact" className="hover:text-[#9A6426]">About</Link></li>
                <li><Link href="/contact" className="hover:text-[#9A6426]">Contact</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-bold mb-5 text-sm text-[#302719]">Legal</h4>
              <ul className="space-y-3 text-[#74664F] text-sm font-medium">
                <li><Link href="/terms" className="hover:text-[#9A6426]">Terms</Link></li>
                <li><Link href="/privacy" className="text-[#9A6426]">Privacy</Link></li>
                <li><Link href="/cookies" className="hover:text-[#9A6426]">Cookies</Link></li>
              </ul>
            </div>

          </div>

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
