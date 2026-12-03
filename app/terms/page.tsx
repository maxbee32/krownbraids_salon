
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
  ScaleIcon,
  LockClosedIcon,
  CreditCardIcon,
  UserGroupIcon,
  ShoppingBagIcon,
  CalendarDaysIcon,
  ExclamationTriangleIcon,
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
/* TERMS SECTIONS                                                      */
/* ------------------------------------------------------------------ */

const sections = [
  {
    id: "introduction",
    number: "01",
    title: "Introduction",
    icon: DocumentTextIcon,
    content: [
      {
        heading: "About KrownBraids",
        text: "KrownBraids is a digital platform designed to support braiding and beauty salons with business management tools, appointment scheduling, client management and access to a supplier marketplace.",
      },
      {
        heading: "Agreement to these terms",
        text: "These Terms and Conditions govern your access to and use of the KrownBraids website, applications and associated services. By creating an account or using our services, you agree to be bound by these terms.",
      },
      {
        heading: "Eligibility",
        text: "You must be at least 18 years old and legally capable of entering into a binding agreement to register for and use a KrownBraids business account.",
      },
    ],
  },
  {
    id: "accounts",
    number: "02",
    title: "Accounts and registration",
    icon: UserGroupIcon,
    content: [
      {
        heading: "Account information",
        text: "You agree to provide accurate, complete and up-to-date information when registering your account. You are responsible for maintaining the accuracy of your business and contact details.",
      },
      {
        heading: "Account security",
        text: "You are responsible for keeping your login credentials confidential and for activities carried out through your account. Please notify us promptly if you suspect unauthorised access.",
      },
      {
        heading: "Account restrictions",
        text: "We reserve the right to suspend or restrict accounts where we reasonably believe there has been misuse, fraudulent activity, a breach of these terms or a risk to other users.",
      },
    ],
  },
  {
    id: "services",
    number: "03",
    title: "Our services",
    icon: CalendarDaysIcon,
    content: [
      {
        heading: "Salon management",
        text: "KrownBraids provides tools for managing appointments, client information, services, business records and other salon-related activities.",
      },
      {
        heading: "Appointment bookings",
        text: "Salon owners are responsible for managing their availability, confirming appointments where required and delivering the services agreed with their customers.",
      },
      {
        heading: "Platform availability",
        text: "We aim to maintain reliable access to our services. However, we cannot guarantee uninterrupted availability and may occasionally need to perform maintenance, updates or improvements.",
      },
    ],
  },
  {
    id: "marketplace",
    number: "04",
    title: "Supplier marketplace",
    icon: ShoppingBagIcon,
    content: [
      {
        heading: "Marketplace participation",
        text: "The KrownBraids marketplace enables eligible salons to discover and purchase products from participating suppliers.",
      },
      {
        heading: "Supplier responsibilities",
        text: "Suppliers are responsible for the accuracy of their product descriptions, pricing, stock availability, order fulfilment and compliance with applicable consumer and trading laws.",
      },
      {
        heading: "Orders and disputes",
        text: "Orders placed through the marketplace are subject to the applicable order details and supplier terms. Customers should contact the relevant supplier or KrownBraids support where an order issue arises.",
      },
      {
        heading: "Product quality",
        text: "Although we may conduct supplier verification checks, we cannot guarantee the quality, suitability or performance of every product listed by third-party suppliers.",
      },
    ],
  },
  {
    id: "pricing",
    number: "05",
    title: "Subscriptions and payments",
    icon: CreditCardIcon,
    content: [
      {
        heading: "Free trial",
        text: "Eligible salon accounts may receive an introductory 60-day free trial. The applicable trial period and any conditions will be communicated during registration.",
      },
      {
        heading: "Subscription fees",
        text: "After the free trial, continued access to subscription features may require payment of the applicable subscription fee. Pricing and billing arrangements will be displayed before you purchase a paid subscription.",
      },
      {
        heading: "Cancellations",
        text: "You may cancel your subscription in accordance with the cancellation process made available through your account or by contacting our support team. Any applicable cancellation and billing conditions will be communicated to you.",
      },
      {
        heading: "Refunds",
        text: "Refund requests will be considered in accordance with applicable UK consumer protection laws and the relevant subscription or transaction terms.",
      },
    ],
  },
  {
    id: "responsibilities",
    number: "06",
    title: "User responsibilities",
    icon: ScaleIcon,
    content: [
      {
        heading: "Acceptable use",
        text: "You agree not to use KrownBraids for unlawful activities, fraudulent transactions, misleading representations, harassment or any activity that interferes with the security or operation of the platform.",
      },
      {
        heading: "Business compliance",
        text: "Salon owners and suppliers remain responsible for obtaining any licences, registrations, permissions and insurance required to operate their businesses.",
      },
      {
        heading: "Accurate information",
        text: "You must ensure that information, service descriptions, prices, product listings and other content you submit to the platform are accurate and lawful.",
      },
    ],
  },
  {
    id: "privacy",
    number: "07",
    title: "Privacy and data protection",
    icon: LockClosedIcon,
    content: [
      {
        heading: "Personal information",
        text: "We collect and process personal information to operate, maintain and improve KrownBraids and provide our services.",
      },
      {
        heading: "Data protection",
        text: "We handle personal information in accordance with applicable UK data protection legislation, including the UK GDPR and Data Protection Act 2018, where applicable.",
      },
      {
        heading: "Your responsibilities",
        text: "Salon owners are responsible for ensuring they have an appropriate lawful basis to collect and use their clients' personal information through the platform.",
      },
      {
        heading: "Further information",
        text: "Please review our Privacy Policy for further details about the information we collect, how we use it and the rights available to individuals.",
        link: "/privacy",
        linkText: "Read our Privacy Policy",
      },
    ],
  },
  {
    id: "intellectual-property",
    number: "08",
    title: "Intellectual property",
    icon: ShieldCheckIcon,
    content: [
      {
        heading: "Platform ownership",
        text: "The KrownBraids name, branding, website design, software, platform features and associated materials are owned by or licensed to KrownBraids and are protected by applicable intellectual property laws.",
      },
      {
        heading: "Permitted use",
        text: "You may use the platform for its intended business purposes. You must not copy, reproduce, distribute, modify or commercially exploit our intellectual property without prior written permission.",
      },
      {
        heading: "User content",
        text: "You retain responsibility for the content you upload or submit. You grant KrownBraids the limited permission necessary to host, process and display that content to provide the services.",
      },
    ],
  },
  {
    id: "liability",
    number: "09",
    title: "Limitation of liability",
    icon: ExclamationTriangleIcon,
    content: [
      {
        heading: "Platform use",
        text: "KrownBraids is provided as a business management and marketplace platform. We do not guarantee that its use will result in increased revenue, customer numbers or business performance.",
      },
      {
        heading: "Third-party services",
        text: "We are not responsible for independent third-party services, websites, payment providers, suppliers or products, except where applicable law provides otherwise.",
      },
      {
        heading: "Legal limitations",
        text: "Nothing in these terms excludes or limits liability where such exclusion or limitation would be unlawful, including liability for death or personal injury caused by negligence, fraud or fraudulent misrepresentation.",
      },
    ],
  },
  {
    id: "termination",
    number: "10",
    title: "Suspension and termination",
    icon: ScaleIcon,
    content: [
      {
        heading: "Termination by you",
        text: "You may stop using KrownBraids and request closure of your account by following the account closure process or contacting our support team.",
      },
      {
        heading: "Termination by us",
        text: "We may suspend or terminate access where there is a material breach of these terms, unlawful activity, security concerns or another legitimate reason.",
      },
      {
        heading: "Data after termination",
        text: "Following account closure, personal information will be retained or deleted in accordance with our Privacy Policy and applicable legal obligations.",
      },
    ],
  },
  {
    id: "changes",
    number: "11",
    title: "Changes to these terms",
    icon: DocumentTextIcon,
    content: [
      {
        heading: "Updates",
        text: "We may update these Terms and Conditions from time to time to reflect changes to our services, business practices or legal requirements.",
      },
      {
        heading: "Notification",
        text: "Where appropriate, we will notify users of material changes through the website, application or registered contact details.",
      },
      {
        heading: "Continued use",
        text: "Where permitted by law, continued use of KrownBraids after updated terms take effect constitutes acceptance of those changes.",
      },
    ],
  },
  {
    id: "governing-law",
    number: "12",
    title: "Governing law",
    icon: ScaleIcon,
    content: [
      {
        heading: "Applicable law",
        text: "These terms are governed by the laws of England and Wales, unless applicable mandatory consumer protection laws require otherwise.",
      },
      {
        heading: "Disputes",
        text: "We encourage users to contact us first to resolve any concerns or disputes informally. Nothing in this section removes any legal rights you may have to bring proceedings before a competent court.",
      },
    ],
  },
];

/* ------------------------------------------------------------------ */
/* PAGE                                                                */
/* ------------------------------------------------------------------ */

export default function TermsPage() {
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
        <div className="fixed inset-0 z-[100] md:hidden" role="dialog" aria-modal="true">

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
                Legal information
              </div>

              <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold text-[#302719] leading-[1.08] tracking-[-0.04em]">
                Terms and
                <span className="block text-[#9A6426] mt-1">
                  Conditions.
                </span>
              </h1>

              <p className="mt-7 text-base md:text-lg text-[#74664F] max-w-2xl leading-relaxed">
                Please read these terms carefully before using KrownBraids.
                They explain your rights, responsibilities and the conditions
                that apply when using our salon management platform and marketplace.
              </p>

              <div className="mt-8 flex flex-wrap items-center gap-4 text-xs font-semibold text-[#74664F]">
                <span className="flex items-center gap-2">
                  <LockClosedIcon className="w-4 h-4 text-[#9A6426]" />
                  Platform policies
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
              "Transparent terms",
              "Account responsibilities",
              "Data protection",
              "Fair platform usage",
            ].map((item) => (
              <span key={item} className="text-sm font-semibold text-[#594B35]">
                {item}
              </span>
            ))}
          </div>
        </section>

        {/* TERMS CONTENT */}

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
                    Our team can help clarify our platform policies.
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

            {/* MAIN TERMS */}

            <div className="space-y-6">

              <div className="bg-white border border-[#D8C58F] rounded-2xl p-7 md:p-9">

                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-[#F3E8C9] border border-[#D8C58F] flex items-center justify-center shrink-0">
                    <DocumentTextIcon className="w-6 h-6 text-[#9A6426]" />
                  </div>

                  <div>
                    <h2 className="text-xl font-bold text-[#302719]">
                      Welcome to KrownBraids
                    </h2>
                    <p className="text-sm text-[#74664F] mt-2 leading-relaxed">
                      These terms form the agreement between you and
                      KrownBraids when you access or use our services.
                      Please make sure you understand them before proceeding.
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

                    </div>

                  </section>
                );
              })}

              {/* FINAL NOTE */}

              <div className="bg-[#302719] rounded-2xl p-8 md:p-10 relative overflow-hidden">

                <div className="absolute -right-16 -top-16 w-64 h-64 bg-[#9A6426]/20 rounded-full blur-3xl" />

                <div className="relative z-10">

                  <ShieldCheckIcon className="w-10 h-10 text-[#E9D9A9] mb-5" />

                  <h2 className="text-2xl md:text-3xl font-extrabold text-white">
                    Need further clarification?
                  </h2>

                  <p className="mt-4 text-sm text-white/70 max-w-xl leading-relaxed">
                    If you have questions about these terms or how KrownBraids
                    works, please get in touch with our team.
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
                <li><Link href="/terms" className="text-[#9A6426]">Terms</Link></li>
                <li><Link href="/privacy" className="hover:text-[#9A6426]">Privacy</Link></li>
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
