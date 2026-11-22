
"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";

import {
  HomeIcon,
  CalendarIcon,
  UserGroupIcon,
  ChartBarIcon,
  ShoppingBagIcon,
  CreditCardIcon,
  CogIcon,
  XMarkIcon,
  ScissorsIcon,
  ArrowRightOnRectangleIcon,
  LifebuoyIcon,
  ClipboardDocumentListIcon,
  ChevronRightIcon,
  MapPinIcon,
} from "@heroicons/react/24/outline";

import {
  HomeIcon as HomeSolid,
  CalendarIcon as CalendarSolid,
  UserGroupIcon as UserGroupSolid,
  ChartBarIcon as ChartBarSolid,
  ShoppingBagIcon as ShoppingBagSolid,
  CreditCardIcon as CreditCardSolid,
  CogIcon as CogSolid,
  ScissorsIcon as ScissorsSolid,
  LifebuoyIcon as LifebuoySolid,
  ClipboardDocumentListIcon as ClipboardDocumentListSolid,
} from "@heroicons/react/24/solid";

import { Logo } from "../ui/Logo";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

export interface SidebarSalon {
  id: number;
  name: string;
  city?: string;
  address?: string;
  selectedPlanId: number | null;
  planName?: string | null;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
}

interface SidebarProps {
  salon: SidebarSalon | null;
  status?: string;
  onLogout: () => void;
  open: boolean;
  onClose: () => void;
}

/* -------------------------------------------------------------------------- */
/* Theme                                                                      */
/* -------------------------------------------------------------------------- */

const COLORS = {
  sidebar: "#E2E8DA",
  sidebarBorder: "#D3DDCC",
  cream: "#FFFDF8",
  creamHover: "#F8F3E9",
  heading: "#302719",
  body: "#74664F",
  muted: "#92917C",
  gold: "#9A6426",
  goldHover: "#80521F",
  peach: "#F5C6AD",
  peachDark: "#B76D4C",
  sage: "#617D5C",
  sageLight: "#EDF2E9",
  border: "#E6DDCA",
};

/* -------------------------------------------------------------------------- */
/* Subscription helpers                                                       */
/* -------------------------------------------------------------------------- */

const getDaysRemaining = (salon: SidebarSalon | null): number => {
  if (!salon?.subscriptionEndDate) return 0;

  const end = new Date(salon.subscriptionEndDate).getTime();

  if (Number.isNaN(end)) return 0;

  const diffMs = end - Date.now();

  if (diffMs <= 0) return 0;

  return Math.ceil(diffMs / 86_400_000);
};

/* -------------------------------------------------------------------------- */
/* Access rules                                                               */
/* -------------------------------------------------------------------------- */

const ACTIVE_STATUSES = ["APPROVED", "ACTIVE", "COMPLETED"];

const PENDING_STATUSES = [
  "PENDING_APPROVAL",
  "PENDING",
  "REVIEW",
];

const REJECTED_STATUSES = ["REJECTED", "DECLINED"];

const ALWAYS_ALLOWED_PENDING = [
  "/dashboard",
  "/dashboard/settings",
  "/dashboard/support",
];

const ALWAYS_ALLOWED_REJECTED = [
  "/dashboard",
  "/dashboard/settings",
  "/dashboard/support",
];

type NavItem = {
  href: string;
  label: string;
  icon: typeof HomeIcon;
  activeIcon: typeof HomeSolid;
  exact?: boolean;
};

const NAV_ITEMS: NavItem[] = [
  {
    href: "/dashboard",
    label: "Overview",
    icon: HomeIcon,
    activeIcon: HomeSolid,
    exact: true,
  },
  {
    href: "/dashboard/bookings",
    label: "Bookings",
    icon: CalendarIcon,
    activeIcon: CalendarSolid,
  },
  {
    href: "/dashboard/services",
    label: "Services",
    icon: ScissorsIcon,
    activeIcon: ScissorsSolid,
  },
  {
    href: "/dashboard/clients",
    label: "Clients",
    icon: UserGroupIcon,
    activeIcon: UserGroupSolid,
  },
  {
    href: "/dashboard/revenue",
    label: "Revenue",
    icon: ChartBarIcon,
    activeIcon: ChartBarSolid,
  },
  {
    href: "/dashboard/marketplace",
    label: "Marketplace",
    icon: ShoppingBagIcon,
    activeIcon: ShoppingBagSolid,
    exact: true,
  },
  {
    href: "/dashboard/marketplace/orders",
    label: "Orders",
    icon: ClipboardDocumentListIcon,
    activeIcon: ClipboardDocumentListSolid,
  },
  {
    href: "/dashboard/subscription",
    label: "Subscription",
    icon: CreditCardIcon,
    activeIcon: CreditCardSolid,
  },
  {
    href: "/dashboard/settings",
    label: "Settings",
    icon: CogIcon,
    activeIcon: CogSolid,
  },
  {
    href: "/dashboard/support",
    label: "Support",
    icon: LifebuoyIcon,
    activeIcon: LifebuoySolid,
  },
] ;

const normaliseStatus = (status?: string): string =>
  (status || "").trim().toUpperCase();

const isNavItemVisible = (
  href: string,
  status?: string
): boolean => {
  if (!status) return true;

  const normalized = normaliseStatus(status);

  if (ACTIVE_STATUSES.includes(normalized)) return true;

  if (PENDING_STATUSES.includes(normalized)) {
    return ALWAYS_ALLOWED_PENDING.includes(href);
  }

  if (REJECTED_STATUSES.includes(normalized)) {
    return ALWAYS_ALLOWED_REJECTED.includes(href);
  }

  return false;
};

/* -------------------------------------------------------------------------- */
/* Sidebar                                                                    */
/* -------------------------------------------------------------------------- */

export function Sidebar({
  salon,
  status,
  onLogout,
  open,
  onClose,
}: SidebarProps) {
  const router = useRouter();
  const pathname = usePathname();

  const daysRemaining = getDaysRemaining(salon);

  const planName =
    salon?.planName?.trim() ||
    (salon?.selectedPlanId ? "Active Plan" : "Trial");

  const hasSubscription = Boolean(salon?.subscriptionEndDate);

  const isExpiringSoon =
    daysRemaining > 0 && daysRemaining <= 7;

  const normalizedStatus = normaliseStatus(status);

  const isRestricted =
    PENDING_STATUSES.includes(normalizedStatus) ||
    REJECTED_STATUSES.includes(normalizedStatus);

  const visibleNavItems = NAV_ITEMS.filter((item) =>
    isNavItemVisible(item.href, status)
  );

  const isActive = (href: string, exact?: boolean) => {
    if (exact) return pathname === href;

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  const salonInitial =
    salon?.name?.trim()?.charAt(0).toUpperCase() || "K";

  const salonLocation =
    salon?.city ||
    salon?.address ||
    "Location not added";

  const accountStatus = ACTIVE_STATUSES.includes(normalizedStatus)
    ? "Salon active"
    : REJECTED_STATUSES.includes(normalizedStatus)
      ? "Application declined"
      : "Application under review";

  const statusDot = ACTIVE_STATUSES.includes(normalizedStatus)
    ? "bg-[#6F8D68]"
    : REJECTED_STATUSES.includes(normalizedStatus)
      ? "bg-[#B96A5B]"
      : "bg-[#C69A4E]";

  return (
    <>
      {/* Mobile overlay */}
      {open && (
        <button
          type="button"
          aria-label="Close navigation menu"
          className="fixed inset-0 z-40 bg-[#302719]/35 backdrop-blur-[2px] md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed left-0 top-0 z-50
          flex h-[100dvh] w-72 flex-col
          border-r border-[#D3DDCC]
          bg-[#E2E8DA]
          transition-transform duration-300 ease-in-out
          ${
            open
              ? "translate-x-0"
              : "-translate-x-full md:translate-x-0"
          }
        `}
      >
        {/* -------------------------------------------------------------- */}
        {/* Brand                                                          */}
        {/* -------------------------------------------------------------- */}

        <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-[#D3DDCC] px-5">
          <div className="flex min-w-0 items-center">
            <Logo href="/dashboard" />
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="flex h-9 w-9 items-center justify-center rounded-xl text-[#61715B] transition-colors hover:bg-white/60 hover:text-[#302719] md:hidden"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* Salon profile                                                  */}
        {/* -------------------------------------------------------------- */}

        <div className="px-3.5 pt-4">
          <div className="rounded-2xl border border-[#D0DCCB] bg-[#D6E0D1] p-3">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#557A63] text-white shadow-sm">
                <span className="text-sm font-bold">
                  {salonInitial}
                </span>
              </div>

              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-[#302719]">
                  {salon?.name || "Your Salon"}
                </p>

                <p className="mt-0.5 flex items-center gap-1 truncate text-[10px] text-[#6E7967]">
                  <MapPinIcon className="h-3 w-3 shrink-0" />
                  {salonLocation}
                </p>
              </div>

              <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-lg bg-white/60 text-[#71806B]">
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </span>
            </div>

            <div className="mt-3 flex items-center gap-2 border-t border-[#C8D4C3] pt-2.5">
              <span className={`h-1.5 w-1.5 rounded-full ${statusDot}`} />

              <span className="text-[10px] font-medium text-[#65745E]">
                {accountStatus}
              </span>
            </div>
          </div>
        </div>

        {/* -------------------------------------------------------------- */}
        {/* Navigation                                                     */}
        {/* -------------------------------------------------------------- */}

        <nav className="custom-scrollbar flex-1 overflow-y-auto px-3.5 py-5">
          <div className="mb-2 px-3">
            <p className="text-[9px] font-bold uppercase tracking-[0.16em] text-[#819079]">
              Workspace
            </p>
          </div>

          <ul className="space-y-1">
            {visibleNavItems.map((item) => {
              const active = isActive(item.href, item.exact);
              const Icon = active ? item.activeIcon : item.icon;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    onClick={onClose}
                    aria-current={active ? "page" : undefined}
                    className={`
                      group flex min-h-[42px] items-center gap-3
                      rounded-xl border px-3
                      transition-all duration-200
                      ${
                        active
                          ? "border-[#E8D8BD] bg-[#FFF8EB] text-[#80521F] shadow-[0_2px_5px_rgba(48,39,25,0.04)]"
                          : "border-transparent text-[#65715E] hover:border-[#D0DCCB] hover:bg-white/50 hover:text-[#302719]"
                      }
                    `}
                  >
                    <Icon
                      className={`
                        h-[17px] w-[17px] shrink-0
                        ${
                          active
                            ? "text-[#9A6426]"
                            : "text-[#7D8D76] group-hover:text-[#617D5C]"
                        }
                      `}
                    />

                    <span
                      className={`min-w-0 flex-1 truncate text-[12px] ${
                        active ? "font-bold" : "font-medium"
                      }`}
                    >
                      {item.label}
                    </span>

                    {active && (
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#B17B3C]" />
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>

          {/* ------------------------------------------------------------ */}
          {/* Subscription card                                            */}
          {/* ------------------------------------------------------------ */}

          {!isRestricted && (
            <div className="mt-6 overflow-hidden rounded-2xl border border-[#EBCBB6] bg-[#F7D8C5] p-3.5">
              <div className="flex items-center justify-between gap-2">
                <div className="flex min-w-0 items-center gap-2">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#EFB99C] text-[#89543C]">
                    <CreditCardIcon className="h-4 w-4" />
                  </div>

                  <span className="truncate text-[11px] font-bold text-[#674532]">
                    {planName}
                  </span>
                </div>

                <span
                  className={`shrink-0 rounded-full px-2 py-1 text-[8px] font-bold ${
                    !hasSubscription
                      ? "bg-white/60 text-[#806C57]"
                      : daysRemaining > 0
                        ? "bg-[#E7EFE2] text-[#54734E]"
                        : "bg-[#F8E9E6] text-[#A34E43]"
                  }`}
                >
                  {!hasSubscription
                    ? "NO PLAN"
                    : daysRemaining > 0
                      ? "ACTIVE"
                      : "EXPIRED"}
                </span>
              </div>

              <div className="mt-3">
                {!hasSubscription ? (
                  <p className="text-[10px] leading-relaxed text-[#785B47]">
                    Choose a subscription to unlock your salon management tools.
                  </p>
                ) : daysRemaining > 0 ? (
                  <>
                    <p className="text-[10px] text-[#785B47]">
                      Subscription remaining
                    </p>

                    <p
                      className={`mt-0.5 text-2xl font-bold tracking-tight ${
                        isExpiringSoon
                          ? "text-[#9B5C36]"
                          : "text-[#503D2D]"
                      }`}
                    >
                      {daysRemaining}
                      <span className="ml-1 text-[11px] font-medium">
                        {daysRemaining === 1 ? "day" : "days"}
                      </span>
                    </p>
                  </>
                ) : (
                  <>
                    <p className="text-[11px] font-semibold text-[#9D4D42]">
                      Your subscription has expired.
                    </p>

                    <p className="mt-1 text-[10px] leading-relaxed text-[#785B47]">
                      Renew your plan to continue using your salon tools.
                    </p>
                  </>
                )}
              </div>

              {isExpiringSoon && (
                <p className="mt-2 rounded-lg bg-white/50 px-2.5 py-2 text-[9px] font-semibold text-[#95602F]">
                  Your subscription is ending soon.
                </p>
              )}

              <button
                type="button"
                onClick={() => router.push("/dashboard/subscription")}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl bg-[#D98768] px-3 py-2.5 text-[10px] font-bold text-white transition-colors hover:bg-[#C87558] focus:outline-none focus:ring-2 focus:ring-[#C87558]/40 focus:ring-offset-2 focus:ring-offset-[#F7D8C5]"
              >
                {!hasSubscription
                  ? "Choose a plan"
                  : planName.toLowerCase() === "trial"
                    ? "Upgrade plan"
                    : "Manage subscription"}
                <ChevronRightIcon className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Restricted account notice */}
          {isRestricted && (
            <div className="mt-5 rounded-xl border border-[#D0DCCB] bg-white/50 p-3">
              <p className="text-[11px] font-bold text-[#596D53]">
                Limited workspace access
              </p>

              <p className="mt-1 text-[10px] leading-relaxed text-[#75816E]">
                Some features will become available once your salon application has been reviewed.
              </p>
            </div>
          )}
        </nav>

        {/* -------------------------------------------------------------- */}
        {/* Bottom account section                                         */}
        {/* -------------------------------------------------------------- */}

        <div className="shrink-0 border-t border-[#D3DDCC] px-3.5 py-3">
          <button
            type="button"
            onClick={onLogout}
            className="group flex w-full items-center gap-3 rounded-xl border border-transparent px-3 py-2.5 text-left text-[12px] font-semibold text-[#68745F] transition-colors hover:border-[#EBD2CC] hover:bg-[#FBF0ED] hover:text-[#A34E43]"
          >
            <ArrowRightOnRectangleIcon className="h-[17px] w-[17px] shrink-0" />
            <span>Sign out</span>
          </button>

          <div className="mt-2 flex items-center justify-between px-3">
            <span className="text-[9px] font-bold tracking-[0.12em] text-[#87947F]">
              KROWNBRAIDS
            </span>

            <span className="text-[9px] text-[#87947F]">
              Salon workspace
            </span>
          </div>
        </div>
      </aside>
    </>
  );
}
