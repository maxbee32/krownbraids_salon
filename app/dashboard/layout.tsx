
"use client";

import {
  useCallback,
  useEffect,
  useState,
  type ComponentType,
  type ReactNode,
  type SVGProps,
} from "react";

import { useRouter, usePathname } from "next/navigation";

import {
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
} from "@heroicons/react/24/outline";

import { Sidebar, SidebarSalon } from "../components/dashboard/Sidebar";
import { TopBar } from "../components/dashboard/TopBar";
import { SessionExpiryModal } from "../components/dashboard/SessionExpiryModal";
import { useSessionExpiry } from "../../lib/useSessionExpiry";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type StatusIcon = ComponentType<SVGProps<SVGSVGElement>>;

interface StatusPresentation {
  label: string;
  color: string;
  bg: string;
  icon: StatusIcon;
}

interface RawSalon {
  id?: number;
  name?: string;
  city?: string;
  address?: string;
  selectedPlanId?: number | null;
  planName?: string | null;
  status?: string;
  onboardingStep?: string;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
  SubscriptionStartDate?: string | null;
  SubscriptionEndDate?: string | null;
  [key: string]: unknown;
}

/* -------------------------------------------------------------------------- */
/* Theme                                                                      */
/* -------------------------------------------------------------------------- */

const THEME = {
  page: "#F7F4ED",
  surface: "#FFFEFB",
  surfaceSoft: "#FDF8EF",
  border: "#E6DDCA",
  heading: "#302719",
  body: "#74664F",
  muted: "#9A8D77",
  accent: "#9A6426",
  accentHover: "#80521F",
  goldLight: "#F4E8D1",
};

/* -------------------------------------------------------------------------- */
/* Status formatting                                                          */
/* -------------------------------------------------------------------------- */

const normaliseStatus = (status?: string | null): string =>
  (status || "").trim().toUpperCase();

const formatStatus = (status: string): StatusPresentation => {
  const normalized = normaliseStatus(status);

  const statuses: Record<string, StatusPresentation> = {
    PENDING_APPROVAL: {
      label: "Pending review",
      color: "text-[#95651F]",
      bg: "bg-[#F8EED9] border-[#EAD9B5]",
      icon: ClockIcon,
    },

    PENDING: {
      label: "Pending review",
      color: "text-[#95651F]",
      bg: "bg-[#F8EED9] border-[#EAD9B5]",
      icon: ClockIcon,
    },

    REVIEW: {
      label: "In review",
      color: "text-[#95651F]",
      bg: "bg-[#F8EED9] border-[#EAD9B5]",
      icon: ClockIcon,
    },

    APPROVED: {
      label: "Active",
      color: "text-[#54734E]",
      bg: "bg-[#EAF1E6] border-[#D4E2CD]",
      icon: CheckCircleIcon,
    },

    ACTIVE: {
      label: "Active",
      color: "text-[#54734E]",
      bg: "bg-[#EAF1E6] border-[#D4E2CD]",
      icon: CheckCircleIcon,
    },

    COMPLETED: {
      label: "Active",
      color: "text-[#54734E]",
      bg: "bg-[#EAF1E6] border-[#D4E2CD]",
      icon: CheckCircleIcon,
    },

    REJECTED: {
      label: "Declined",
      color: "text-[#A34E43]",
      bg: "bg-[#F8E9E6] border-[#EBD2CC]",
      icon: XCircleIcon,
    },

    DECLINED: {
      label: "Declined",
      color: "text-[#A34E43]",
      bg: "bg-[#F8E9E6] border-[#EBD2CC]",
      icon: XCircleIcon,
    },
  };

  return (
    statuses[normalized] || {
      label: status?.replace(/_/g, " ") || "Unknown",
      color: "text-[#74664F]",
      background: "bg-[#F3EFE6] border-[#E6DDCA]",
      icon: ClockIcon,
    }
  );
};

/* -------------------------------------------------------------------------- */
/* Route access rules                                                          */
/* -------------------------------------------------------------------------- */

const ACTIVE_STATUSES = ["APPROVED", "ACTIVE", "COMPLETED"];

const REJECTED_STATUSES = ["REJECTED", "DECLINED"];

const ALWAYS_ALLOWED = [
  "/dashboard/support",
  "/dashboard/settings",
];

const isPathAllowed = (
  pathname: string,
  salonStatus: string
): boolean => {
  // The dashboard overview is always accessible.
  if (pathname === "/dashboard") {
    return true;
  }

  // Support and settings remain accessible while an application is pending.
  const isAlwaysAllowed = ALWAYS_ALLOWED.some(
    (path) => pathname === path || pathname.startsWith(`${path}/`)
  );

  if (isAlwaysAllowed) {
    return true;
  }

  // All other dashboard routes require an active salon.
  return ACTIVE_STATUSES.includes(normaliseStatus(salonStatus));
};

/* -------------------------------------------------------------------------- */
/* Salon normalisation                                                         */
/* -------------------------------------------------------------------------- */

const toSidebarSalon = (raw: RawSalon): SidebarSalon => ({
  id: raw.id ?? 0,
  name: raw.name || "Your Salon",
  city: raw.city || "",
  address: raw.address || "",
  selectedPlanId: raw.selectedPlanId ?? null,
  planName: raw.planName ?? null,

  subscriptionStartDate:
    raw.subscriptionStartDate ??
    raw.SubscriptionStartDate ??
    null,

  subscriptionEndDate:
    raw.subscriptionEndDate ??
    raw.SubscriptionEndDate ??
    null,
});

/* -------------------------------------------------------------------------- */
/* Loading screen                                                              */
/* -------------------------------------------------------------------------- */

function DashboardLoadingScreen() {
  return (
    <div
      className="flex min-h-screen w-full items-center justify-center"
      style={{ backgroundColor: THEME.page }}
    >
      <div className="flex flex-col items-center text-center">
        <div className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E6DDCA] bg-white shadow-sm">
          <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#EADCC4] border-t-[#9A6426]" />
        </div>

        <h2 className="mt-5 text-sm font-semibold tracking-wide text-[#302719]">
          KrownBraids
        </h2>

        <p className="mt-1 text-sm text-[#8B7E68]">
          Preparing your workspace...
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Layout                                                                      */
/* -------------------------------------------------------------------------- */

export default function DashboardLayout({
  children,
}: {
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();

  const [salon, setSalon] = useState<SidebarSalon | null>(null);
  const [salonStatus, setSalonStatus] = useState<string | null>(null);

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [verified, setVerified] = useState(false);
  const [hasToken, setHasToken] = useState<boolean | null>(null);

  const { msRemaining, showWarning, refresh } = useSessionExpiry();

  /* ---------------------------------------------------------------------- */
  /* Salon loader                                                             */
  /* ---------------------------------------------------------------------- */

  const loadSalon = useCallback(
    async (
      opts?: { enforceRouteGuards?: boolean }
    ): Promise<string | null> => {
      const enforceRouteGuards = opts?.enforceRouteGuards ?? false;

      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          if (enforceRouteGuards) {
            router.replace("/login");
          }

          return null;
        }

        /* Load onboarding information */

        const onboardingResponse = await fetch(
          "/api/auth/business/salons/onboarding",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (!onboardingResponse.ok) {
          if (enforceRouteGuards && onboardingResponse.status === 404) {
            router.replace("/setup");
          }

          return null;
        }

        const onboardingData = await onboardingResponse.json();

        const salonId = onboardingData.salonId || onboardingData.id;

        if (!salonId) {
          if (enforceRouteGuards) {
            router.replace("/setup");
          }

          return null;
        }

        /* Load complete salon information */

        const salonResponse = await fetch(
          `/api/auth/business/salons/${salonId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        let resolvedStatus: string;

        if (salonResponse.ok) {
          const data = await salonResponse.json();

          const full: RawSalon = data.data || data;

          if (full?.id) {
            setSalon(toSidebarSalon(full));

            resolvedStatus =
              full.status ||
              full.onboardingStep ||
              "PENDING_APPROVAL";

            setSalonStatus(resolvedStatus);
          } else {
            resolvedStatus = "PENDING_APPROVAL";
            setSalonStatus(resolvedStatus);
          }
        } else {
          setSalon({
            id: salonId,
            name: "Your Salon",
            city: "",
            address: "",
            selectedPlanId: onboardingData.selectedPlanId ?? null,
            planName: null,
            subscriptionStartDate: null,
            subscriptionEndDate: null,
          });

          resolvedStatus =
            onboardingData.step ||
            onboardingData.status ||
            "PENDING_APPROVAL";

          setSalonStatus(resolvedStatus);
        }

        // The plan-changed listener only refreshes sidebar information.
        if (!enforceRouteGuards) {
          return resolvedStatus;
        }

        /* Route guards */

        const normalizedStatus = normaliseStatus(resolvedStatus);

        if (REJECTED_STATUSES.includes(normalizedStatus)) {
          router.replace("/pending");
          return resolvedStatus;
        }

        const onboardingCompleted =
          onboardingData.completed ||
          normaliseStatus(onboardingData.step) === "COMPLETED";

        if (!onboardingCompleted) {
          router.replace("/setup");
          return resolvedStatus;
        }

        if (!isPathAllowed(pathname, normalizedStatus)) {
          router.replace("/dashboard");
          return resolvedStatus;
        }

        setVerified(true);

        return resolvedStatus;
      } catch (error) {
        console.error("Error loading salon:", error);
        return null;
      }
    },
    [pathname, router]
  );

  /* ---------------------------------------------------------------------- */
  /* Effects                                                                  */
  /* ---------------------------------------------------------------------- */

  // 1. Check authentication token.
  useEffect(() => {
    const pending = window.setTimeout(() => {
      const token = localStorage.getItem("adminToken");

      setHasToken(Boolean(token));

      if (!token) {
        router.replace("/login");
      }
    }, 0);
    return () => window.clearTimeout(pending);
  }, [router]);

  // 2. Notify the application when the session is about to expire.
  useEffect(() => {
    if (showWarning) {
      window.dispatchEvent(new CustomEvent("session-expiring"));
    }
  }, [showWarning]);

  // 3. Verify onboarding and salon access.
  useEffect(() => {
    if (hasToken !== true) {
      return;
    }

    const pending = window.setTimeout(() => loadSalon({ enforceRouteGuards: true }), 0);
    return () => window.clearTimeout(pending);
  }, [hasToken, pathname, loadSalon]);

  // 4. Refresh sidebar information after a plan change.
  useEffect(() => {
    if (hasToken !== true) {
      return;
    }

    const handler = () => {
      loadSalon({ enforceRouteGuards: false });
    };

    window.addEventListener("plan-changed", handler);

    return () => {
      window.removeEventListener("plan-changed", handler);
    };
  }, [hasToken, loadSalon]);

  /* ---------------------------------------------------------------------- */
  /* Authentication handlers                                                 */
  /* ---------------------------------------------------------------------- */

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");

    router.push("/login");
  };

  const handleStaySignedIn = async () => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        handleLogout();
        return;
      }

      const response = await fetch("/api/auth/refresh", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!response.ok) {
        handleLogout();
        return;
      }

      const json = await response.json();

      const newToken = json.token || json.data?.token;

      if (!newToken) {
        handleLogout();
        return;
      }

      localStorage.setItem("adminToken", newToken);

      refresh();
    } catch (error) {
      console.error("Failed to refresh session:", error);
      handleLogout();
    }
  };

  /* ---------------------------------------------------------------------- */
  /* Render states                                                            */
  /* ---------------------------------------------------------------------- */

  if (hasToken === null) {
    return <DashboardLoadingScreen />;
  }

  if (hasToken === false) {
    return null;
  }

  if (!verified) {
    return <DashboardLoadingScreen />;
  }

  /* ---------------------------------------------------------------------- */
  /* Verified dashboard                                                       */
  /* ---------------------------------------------------------------------- */

  const statusLabel = salonStatus
    ? formatStatus(salonStatus)
    : null;

  const pageLabel = (() => {
    if (pathname === "/dashboard") {
      return "Overview";
    }

    const segment =
      pathname.split("/").filter(Boolean).pop() || "";

    return segment.charAt(0).toUpperCase() + segment.slice(1);
  })();

  return (
    <div
      className="relative min-h-screen w-full overflow-x-hidden text-[#302719]"
      style={{ backgroundColor: THEME.page }}
    >
      {/* Main application shell */}

      <Sidebar
        salon={salon}
        status={salonStatus ?? undefined}
        onLogout={handleLogout}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      {/* Main content area */}

      <div className="relative min-h-screen md:pl-72">
        <TopBar
  pageLabel={pageLabel}
  status={statusLabel}
  onOpenSidebar={() => setSidebarOpen(true)}
/>

        <main className="mx-auto w-full max-w-[1600px] px-4 py-5 sm:px-6 md:px-8 md:py-8">
          {children}
        </main>
      </div>

      {/* Session expiry */}

      <SessionExpiryModal
        open={showWarning}
        msRemaining={msRemaining}
        onStay={handleStaySignedIn}
        onLogout={handleLogout}
      />
    </div>
  );
}
