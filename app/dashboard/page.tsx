
"use client";

import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

import {
  ArrowRightIcon,
  ArrowPathIcon,
  BanknotesIcon,
  BuildingOfficeIcon,
  CalendarDaysIcon,
  CalendarIcon,
  ChartBarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  EnvelopeIcon,
  MapPinIcon,
  ShieldCheckIcon,
  Squares2X2Icon,
  UserGroupIcon,
} from "@heroicons/react/24/outline";

import {
  CalendarDaysIcon as CalendarSolid,
  UserGroupIcon as UsersSolid,
  BanknotesIcon as BanknotesSolid,
  Squares2X2Icon as SquaresSolid,
} from "@heroicons/react/24/solid";

import { useServiceContext } from "@/app/context/ServiceContext";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface SalonData {
  id: number;
  name: string;
  address: string;
  city: string;
  status: string;
  onboardingStep: string;
  selectedPlanId: number | null;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
  rejectionReason?: string;
  rejectedAt?: string;
}

interface DashboardBooking {
  id: string;
  clientName: string;
  serviceName: string;
  date: string;
  time: string;
  duration: number;
  amount: number;
  status: string;
  paymentStatus?: string | null;
}

type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show";

type ActivityItem = {
  text: string;
  time: string;
  type: "pending" | "confirmed" | "payment";
};

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const toISODate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const mapBackendStatus = (status: string): BookingStatus => {
  const value = (status ?? "").toUpperCase();

  if (value === "PENDING") return "pending";
  if (value === "CONFIRMED") return "confirmed";
  if (value === "COMPLETED") return "completed";

  if (value === "CANCELLED" || value === "REJECTED") {
    return "cancelled";
  }

  if (value === "NO_SHOW") return "no-show";

  return "pending";
};

const formatTime = (time: string) => {
  if (!time || !time.includes(":")) return time || "—";

  const [hours, minutes] = time.split(":");
  const hour = parseInt(hours, 10);

  if (Number.isNaN(hour)) return time;

  const ampm = hour >= 12 ? "PM" : "AM";
  const hour12 = hour % 12 || 12;

  return `${hour12}:${minutes.slice(0, 2)} ${ampm}`;
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const formatDuration = (minutes: number) => {
  if (!minutes || minutes <= 0) return "—";

  if (minutes >= 60) {
    const hours = Math.floor(minutes / 60);
    const remaining = minutes % 60;

    return remaining === 0
      ? `${hours}h`
      : `${hours}h ${remaining}m`;
  }

  return `${minutes}m`;
};

const formatRelative = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00`);

  if (Number.isNaN(date.getTime())) return isoDate;

  const now = new Date();
  now.setHours(0, 0, 0, 0);

  const difference = Math.round(
    (date.getTime() - now.getTime()) / 86400000
  );

  if (difference === 0) return "Today";
  if (difference === 1) return "Tomorrow";
  if (difference === -1) return "Yesterday";

  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const formatLongDate = (date: Date) =>
  date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });

const getGreeting = () => {
  const hour = new Date().getHours();

  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";

  return "Good evening";
};

/* -------------------------------------------------------------------------- */
/* Statistics                                                                 */
/* -------------------------------------------------------------------------- */

const STAT_DEFS = [
  {
    label: "Today's bookings",
    key: "bookings",
    icon: CalendarSolid,
    background: "bg-[#F8E4D3]",
    iconBackground: "bg-[#EFA77F]",
    iconColor: "text-white",
    href: "/dashboard/bookings",
    description: "Appointments scheduled today",
  },
  {
    label: "Upcoming clients",
    key: "clients",
    icon: UsersSolid,
    background: "bg-[#E8EBDD]",
    iconBackground: "bg-[#A8B99D]",
    iconColor: "text-white",
    href: "/dashboard/clients",
    description: "Clients with upcoming bookings",
  },
  {
    label: "Revenue this month",
    key: "revenue",
    icon: BanknotesSolid,
    background: "bg-[#F6E7C5]",
    iconBackground: "bg-[#D9B36D]",
    iconColor: "text-white",
    href: "/dashboard/revenue",
    description: "Completed booking revenue",
  },
  {
    label: "Services",
    key: "services",
    icon: SquaresSolid,
    background: "bg-[#E5E9E9]",
    iconBackground: "bg-[#93A9AD]",
    iconColor: "text-white",
    href: "/dashboard/services",
    description: "Services offered by your salon",
  },
] as const;

/* -------------------------------------------------------------------------- */
/* Main dashboard                                                             */
/* -------------------------------------------------------------------------- */

export default function DashboardPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [salon, setSalon] = useState<SalonData | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          router.replace("/login");
          return;
        }

        const onboardingResponse = await fetch(
          "/api/auth/business/salons/onboarding",
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!active) return;

        if (!onboardingResponse.ok) {
          if (onboardingResponse.status === 404) {
            router.replace("/setup");
            return;
          }

          setError("We couldn't retrieve your salon information.");
          return;
        }

        const onboardingData = await onboardingResponse.json();

        if (
          !onboardingData.completed &&
          onboardingData.step !== "COMPLETED"
        ) {
          router.replace("/setup");
          return;
        }

        const salonId = onboardingData.salonId || onboardingData.id;

        if (!salonId) {
          router.replace("/setup");
          return;
        }

        const salonResponse = await fetch(
          `/api/auth/business/salons/${encodeURIComponent(String(salonId))}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!active) return;

        if (salonResponse.ok) {
          const data = await salonResponse.json();
          const full = data.data || data;

          if (full?.id) {
            setSalon(full);
          } else {
            setError("No salon information was returned.");
          }
        } else {
          setSalon({
            id: Number(salonId),
            name: "Your Salon",
            address: "",
            city: "",
            status: onboardingData.step || "PENDING_APPROVAL",
            onboardingStep: onboardingData.step || "REVIEW",
            selectedPlanId: onboardingData.selectedPlanId ?? null,
          });
        }
      } catch (err) {
        console.error("Dashboard loading failed:", err);

        if (active) {
          setError("An error occurred while loading your dashboard.");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, [router]);

  const status = (
    salon?.status ||
    salon?.onboardingStep ||
    "PENDING_APPROVAL"
  ).toUpperCase();

  const isRejected = ["REJECTED", "DECLINED"].includes(status);

  const isPending = [
    "PENDING_APPROVAL",
    "PENDING",
    "REVIEW",
  ].includes(status);

  useEffect(() => {
    if (!loading && salon && isRejected) {
      router.replace("/rejected");
    }
  }, [loading, salon, isRejected, router]);

  if (loading) {
    return <DashboardLoading />;
  }

  if (error) {
    return <DashboardError message={error} />;
  }

  if (!salon || isRejected) return null;

  if (isPending) {
    return <PendingView salon={salon} router={router} />;
  }

  return <ApprovedView salon={salon} router={router} />;
}

/* -------------------------------------------------------------------------- */
/* Loading                                                                    */
/* -------------------------------------------------------------------------- */

function DashboardLoading() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-[#E9DCC5] border-t-[#9A6426]" />
        <p className="mt-4 text-sm text-[#81745F]">
          Preparing your dashboard...
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Error                                                                      */
/* -------------------------------------------------------------------------- */

function DashboardError({ message }: { message: string }) {
  return (
    <div className="mx-auto mt-8 max-w-lg rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-8 text-center shadow-sm">
      <div className="mx-auto mb-5 flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FBEDEC]">
        <ExclamationTriangleIcon className="h-7 w-7 text-[#B65D50]" />
      </div>

      <h2 className="text-lg font-bold text-[#302719]">
        Unable to load dashboard
      </h2>

      <p className="mb-6 mt-2 text-sm text-[#81745F]">{message}</p>

      <button
        type="button"
        onClick={() => window.location.reload()}
        className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-6 py-3 text-sm font-semibold text-white transition-colors hover:bg-[#80521F]"
      >
        <ArrowPathIcon className="h-4 w-4" />
        Try again
      </button>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Pending approval                                                           */
/* -------------------------------------------------------------------------- */

function PendingView({
  salon,
  router,
}: {
  salon: SalonData;
  router: ReturnType<typeof useRouter>;
}) {
  return (
    <div className="mx-auto max-w-4xl space-y-5">
      <section className="rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-5 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#F4E8D2]">
            <BuildingOfficeIcon className="h-6 w-6 text-[#9A6426]" />
          </div>

          <div className="min-w-0 flex-1">
            <h2 className="truncate text-base font-bold text-[#302719]">
              {salon.name || "Your salon"}
            </h2>

            <p className="mt-1 flex items-center gap-1 text-xs text-[#81745F]">
              <MapPinIcon className="h-3.5 w-3.5 shrink-0" />
              {salon.address && salon.city
                ? `${salon.address}, ${salon.city}`
                : "No address on file"}
            </p>
          </div>

          <span className="hidden items-center gap-1.5 rounded-full bg-[#FBF2E1] px-3 py-1.5 text-[11px] font-semibold text-[#916020] sm:inline-flex">
            <ClockIcon className="h-3.5 w-3.5" />
            Under review
          </span>
        </div>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-sm">
        <div className="h-1 bg-[#D6B77D]" />

        <div className="p-6 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#FBF2E1]">
              <ClockIcon className="h-6 w-6 text-[#9A6426]" />
            </div>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#9A6426]">
                Application status
              </span>

              <h1 className="mt-1 text-xl font-bold text-[#302719] sm:text-2xl">
                Your salon is under review
              </h1>

              <p className="mt-2 max-w-2xl text-sm leading-6 text-[#81745F]">
                Your application for{" "}
                <span className="font-semibold text-[#493A25]">
                  {salon.name}
                </span>{" "}
                has been submitted successfully. Our team is reviewing your
                business information before activating your salon.
              </p>
            </div>
          </div>

          <div className="mt-8 rounded-xl border border-[#EDE5D5] bg-[#FAF7F0] p-5 sm:p-6">
            <div className="mb-6 flex items-center justify-between">
              <h2 className="text-sm font-bold text-[#302719]">
                Application progress
              </h2>

              <span className="text-[10px] font-bold uppercase tracking-wider text-[#9A6426]">
                In progress
              </span>
            </div>

            <div className="space-y-6">
              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#E8EEE4]">
                  <CheckCircleIcon className="h-5 w-5 text-[#617D5C]" />
                </div>

                <div className="pt-1">
                  <p className="text-sm font-semibold text-[#302719]">
                    Application submitted
                  </p>
                  <p className="mt-1 text-xs text-[#81745F]">
                    Your business and payment details have been received.
                  </p>
                </div>
              </div>

              <div className="ml-4 h-5 border-l border-dashed border-[#D8C8A7]" />

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#F0E1C3]">
                  <ClockIcon className="h-5 w-5 text-[#9A6426]" />
                </div>

                <div className="pt-1">
                  <p className="text-sm font-semibold text-[#302719]">
                    Business verification
                  </p>
                  <p className="mt-1 text-xs text-[#81745F]">
                    Our team is currently reviewing your application.
                  </p>
                </div>

                <span className="ml-auto text-[10px] font-semibold text-[#9A6426]">
                  Current
                </span>
              </div>

              <div className="ml-4 h-5 border-l border-dashed border-[#D8C8A7]" />

              <div className="flex items-start gap-3">
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-[#E6DDCA] bg-white">
                  <Squares2X2Icon className="h-4 w-4 text-[#B7A98E]" />
                </div>

                <div className="pt-1">
                  <p className="text-sm font-semibold text-[#74664F]">
                    Salon dashboard access
                  </p>
                  <p className="mt-1 text-xs text-[#A19580]">
                    Your salon management tools become available after approval.
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 grid gap-4 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-[#EDE5D5] p-4">
              <ShieldCheckIcon className="h-5 w-5 shrink-0 text-[#9A6426]" />
              <div>
                <p className="text-xs font-bold text-[#493A25]">
                  Why do we review applications?
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
                  We verify salon information to maintain a trustworthy
                  platform for salon owners and clients.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-[#EDE5D5] p-4">
              <EnvelopeIcon className="h-5 w-5 shrink-0 text-[#9A6426]" />
              <div>
                <p className="text-xs font-bold text-[#493A25]">
                  Stay informed
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
                  We will notify you when your application status changes.
                </p>
              </div>
            </div>
          </div>

          <div className="mt-7 flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => router.push("/setup")}
              className="flex-1 rounded-xl border border-[#E6DDCA] bg-white py-3 text-sm font-semibold text-[#74664F] transition-colors hover:bg-[#FAF7F0]"
            >
              Review application
            </button>

            <button
              type="button"
              onClick={() => router.push("/dashboard/support")}
              className="flex-1 rounded-xl bg-[#9A6426] py-3 text-sm font-semibold text-white transition-colors hover:bg-[#80521F]"
            >
              Contact support
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Approved dashboard                                                         */
/* -------------------------------------------------------------------------- */

function ApprovedView({
  salon,
  router,
}: {
  salon: SalonData;
  router: ReturnType<typeof useRouter>;
}) {
  const { serviceCount, refreshServiceCount } = useServiceContext();

  const [bookings, setBookings] = useState<DashboardBooking[]>([]);
  const [bookingsLoading, setBookingsLoading] = useState(true);

  useEffect(() => {
    refreshServiceCount();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Load salon bookings */

  useEffect(() => {
    let active = true;

    const load = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) return;

        const response = await fetch("/api/auth/bookings/salon", {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!response.ok) {
          console.warn(
            "Could not load dashboard bookings:",
            response.status
          );
          return;
        }

        const responseData = await response.json();

        const data = Array.isArray(responseData)
          ? responseData
          : Array.isArray(responseData.data)
            ? responseData.data
            : [];

        const mapped: DashboardBooking[] = data.map(
          (booking: Record<string, unknown>) => ({
            id: String(booking.id),
            clientName: String(booking.customerName ?? ""),
            serviceName: String(booking.serviceName ?? ""),
            date: String(booking.appointmentDate ?? ""),
            time: String(booking.appointmentTime ?? "").slice(0, 5),
            duration: Number(booking.durationMinutes ?? 0),
            amount: Number(booking.servicePrice ?? 0),
            status: mapBackendStatus(String(booking.status ?? "")),
            paymentStatus: booking.paymentStatus
              ? String(booking.paymentStatus)
              : null,
          })
        );

        if (active) {
          setBookings(mapped);
        }
      } catch (err) {
        console.warn("Dashboard bookings fetch failed:", err);
      } finally {
        if (active) {
          setBookingsLoading(false);
        }
      }
    };

    load();

    return () => {
      active = false;
    };
  }, []);

  const today = toISODate(new Date());

  const todaysBookings = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.date === today && booking.status !== "cancelled"
        )
        .sort((a, b) => a.time.localeCompare(b.time)),
    [bookings, today]
  );

  const upcomingBookings = useMemo(
    () =>
      bookings
        .filter(
          (booking) =>
            booking.date >= today &&
            booking.status !== "cancelled" &&
            booking.status !== "completed"
        )
        .sort((a, b) => {
          const dateDifference = a.date.localeCompare(b.date);

          return dateDifference !== 0
            ? dateDifference
            : a.time.localeCompare(b.time);
        }),
    [bookings, today]
  );

  const stats = useMemo(() => {
    const now = new Date();

    const startOfMonth = toISODate(
      new Date(now.getFullYear(), now.getMonth(), 1)
    );

    const endOfMonth = toISODate(
      new Date(now.getFullYear(), now.getMonth() + 1, 0)
    );

    const monthBookings = bookings.filter(
      (booking) =>
        booking.date >= startOfMonth && booking.date <= endOfMonth
    );

    const monthRevenue = monthBookings
      .filter((booking) => booking.status === "completed")
      .reduce((sum, booking) => sum + booking.amount, 0);

    const uniqueClients = new Set(
      upcomingBookings
        .map((booking) => booking.clientName.trim().toLowerCase())
        .filter(Boolean)
    );

    return {
      todayCount: todaysBookings.length,
      upcomingClients: uniqueClients.size,
      monthRevenue,
      pendingCount: bookings.filter(
        (booking) => booking.status === "pending"
      ).length,
    };
  }, [bookings, todaysBookings, upcomingBookings]);

  const getStatValue = (key: string) => {
    if (key === "services") return serviceCount.toString();
    if (key === "bookings") return stats.todayCount.toString();
    if (key === "clients") return stats.upcomingClients.toString();
    if (key === "revenue") return formatCurrency(stats.monthRevenue);

    return "0";
  };

  const activity = useMemo<ActivityItem[]>(() => {
    const items: ActivityItem[] = [];

    bookings
      .filter((booking) => booking.status === "pending")
      .slice(0, 2)
      .forEach((booking) => {
        items.push({
          text: `New booking — ${booking.clientName}, ${booking.serviceName}`,
          time: `${formatRelative(booking.date)} · ${formatTime(booking.time)}`,
          type: "pending",
        });
      });

    bookings
      .filter((booking) => booking.status === "confirmed")
      .slice(0, 1)
      .forEach((booking) => {
        items.push({
          text: `Confirmed — ${booking.clientName}, ${booking.serviceName}`,
          time: formatRelative(booking.date),
          type: "confirmed",
        });
      });

    bookings
      .filter(
        (booking) =>
          booking.status === "completed" &&
          booking.paymentStatus === "SUCCESS"
      )
      .slice(0, 1)
      .forEach((booking) => {
        items.push({
          text: `Payment of ${formatCurrency(booking.amount)} received from ${booking.clientName}`,
          time: formatRelative(booking.date),
          type: "payment",
        });
      });

    return items.slice(0, 4);
  }, [bookings]);

  const firstName = salon.name?.split(" ")[0] || "there";
  const todayDate = formatLongDate(new Date());

  return (
    <div className="space-y-6 sm:space-y-7">
      {/* ------------------------------------------------------------------ */}
      {/* Welcome header                                                     */}
      {/* ------------------------------------------------------------------ */}

      <section className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <div className="mb-2 flex items-center gap-2 text-[11px] font-semibold text-[#8C795F]">
            <span>Dashboard</span>
            <span className="text-[#C6B99F]">›</span>
            <span className="text-[#9A6426]">Overview</span>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#302719] sm:text-3xl">
            {getGreeting()}, {firstName}
          </h1>

          <p className="mt-2 text-sm text-[#81745F]">
            Here&apos;s what&apos;s happening across your salon today.
          </p>
        </div>

        <div className="flex items-center gap-2 self-start rounded-full border border-[#E6DDCA] bg-[#FFFEFB] px-3.5 py-2 sm:self-auto">
          <span className="h-2 w-2 rounded-full bg-[#78966E]" />
          <span className="text-xs font-semibold text-[#617D5C]">
            Salon active
          </span>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Featured booking panel                                             */}
      {/* ------------------------------------------------------------------ */}

      <section className="relative overflow-hidden rounded-[22px] border border-[#F0D8C5] bg-[#F8DDCA] p-5 shadow-sm sm:p-7 lg:p-8">
        <div className="pointer-events-none absolute -right-16 -top-20 h-64 w-64 rounded-full bg-[#F3C6A8]/50" />
        <div className="pointer-events-none absolute -bottom-28 right-28 h-64 w-64 rounded-full bg-[#F5CBB0]/50" />

        <div className="relative grid gap-7 lg:grid-cols-[1.15fr_0.85fr] lg:items-center">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full border border-[#EAC6AD] bg-[#FFF1E6] px-3 py-1.5 text-[10px] font-bold uppercase tracking-wider text-[#9B6848]">
              <CalendarDaysIcon className="h-3.5 w-3.5" />
              Today&apos;s salon overview
            </span>

            <h2 className="mt-4 max-w-lg text-2xl font-bold leading-tight tracking-tight text-[#352A25] sm:text-3xl">
              Your salon is ready for a beautiful day.
            </h2>

            <p className="mt-2 text-sm text-[#806A58]">
              {todayDate}
            </p>

            <p className="mt-4 max-w-md text-sm leading-6 text-[#806A58]">
              Keep track of your appointments, stay connected with clients,
              and manage your salon from one place.
            </p>

            <div className="mt-6 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => router.push("/dashboard/bookings")}
                className="inline-flex items-center gap-2 rounded-xl bg-[#D98D69] px-5 py-3 text-xs font-bold text-white shadow-sm transition-colors hover:bg-[#C97B58]"
              >
                Open bookings
                <ArrowRightIcon className="h-4 w-4" />
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard/services")}
                className="inline-flex items-center gap-2 rounded-xl border border-[#E8C8B2] bg-[#FFF4EB] px-5 py-3 text-xs font-semibold text-[#79583F] transition-colors hover:bg-white"
              >
                Manage services
              </button>
            </div>
          </div>

          <div className="relative">
            <div className="rounded-2xl border border-white/70 bg-[#FFF8F0]/90 p-5 shadow-sm sm:p-6">
              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold text-[#806A58]">
                    Today&apos;s appointments
                  </p>
                  <p className="mt-1 text-4xl font-bold tracking-tight text-[#352A25]">
                    {bookingsLoading ? "—" : stats.todayCount}
                  </p>
                </div>

                <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#F3D7C4]">
                  <CalendarDaysIcon className="h-6 w-6 text-[#A66E4E]" />
                </div>
              </div>

              <div className="my-5 h-px bg-[#EDE0D3]" />

              <div className="flex items-center justify-between gap-3">
                <div>
                  <p className="text-xs text-[#806A58]">
                    Awaiting confirmation
                  </p>
                  <p className="mt-1 text-lg font-bold text-[#352A25]">
                    {bookingsLoading ? "—" : stats.pendingCount}
                  </p>
                </div>

                <Link
                  href="/dashboard/bookings"
                  className="inline-flex items-center gap-1 text-xs font-semibold text-[#A66E4E] hover:text-[#80521F]"
                >
                  View schedule
                  <ArrowRightIcon className="h-3.5 w-3.5" />
                </Link>
              </div>

              <div className="mt-4 flex items-center gap-2 rounded-xl bg-[#F5EBDD] px-3 py-2.5">
                <CheckCircleIcon className="h-4 w-4 shrink-0 text-[#718767]" />
                <p className="text-[11px] text-[#75634F]">
                  Your salon workspace is active and ready.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Statistics                                                         */}
      {/* ------------------------------------------------------------------ */}

      <section>
        <div className="mb-4 flex items-end justify-between gap-3">
          <div>
            <h2 className="text-base font-bold text-[#302719]">
              Your salon at a glance
            </h2>
            <p className="mt-1 text-xs text-[#81745F]">
              A snapshot of your business performance.
            </p>
          </div>

          <span className="hidden text-[10px] font-semibold uppercase tracking-wider text-[#9A8D77] sm:block">
            This month
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3 xl:grid-cols-4">
          {STAT_DEFS.map((stat) => {
            const Icon = stat.icon;

            return (
              <Link
                key={stat.key}
                href={stat.href}
                className={`group relative min-w-0 overflow-hidden rounded-2xl border border-black/[0.035] ${stat.background} p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md sm:p-5`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-xl ${stat.iconBackground}`}
                  >
                    <Icon className={`h-5 w-5 ${stat.iconColor}`} />
                  </div>

                  <ArrowRightIcon className="h-4 w-4 text-[#9A8D77] transition-transform group-hover:translate-x-1" />
                </div>

                <p className="mt-5 break-words text-2xl font-bold tracking-tight text-[#352A25] sm:text-3xl">
                  {bookingsLoading && stat.key !== "services"
                    ? "—"
                    : getStatValue(stat.key)}
                </p>

                <p className="mt-1.5 text-xs font-bold text-[#594737]">
                  {stat.label}
                </p>

                <p className="mt-1 text-[10px] leading-relaxed text-[#806F5D]">
                  {stat.description}
                </p>
              </Link>
            );
          })}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Main dashboard panels                                              */}
      {/* ------------------------------------------------------------------ */}

      <div className="grid grid-cols-1 gap-4 xl:grid-cols-[1.35fr_0.85fr]">
        {/* Today's schedule */}

        <section className="overflow-hidden rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-sm">
          <div className="flex items-center justify-between gap-3 border-b border-[#EDE5D5] p-5">
            <div>
              <h2 className="text-sm font-bold text-[#302719]">
                Today&apos;s schedule
              </h2>
              <p className="mt-1 text-xs text-[#81745F]">
                Your appointments for today.
              </p>
            </div>

            <Link
              href="/dashboard/bookings"
              className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#9A6426] transition-colors hover:text-[#80521F]"
            >
              View calendar
              <ArrowRightIcon className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="p-4 sm:p-5">
            {bookingsLoading ? (
              <PanelLoading />
            ) : todaysBookings.length === 0 ? (
              <EmptyState
                icon={<CalendarIcon className="h-6 w-6 text-[#B4A78F]" />}
                title="No appointments today"
                description="Your schedule is clear for now."
              >
                {upcomingBookings.length > 0 && (
                  <Link
                    href="/dashboard/bookings"
                    className="mt-4 inline-flex items-center gap-1 text-xs font-semibold text-[#9A6426] hover:text-[#80521F]"
                  >
                    View {upcomingBookings.length} upcoming booking
                    {upcomingBookings.length === 1 ? "" : "s"}
                    <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                )}
              </EmptyState>
            ) : (
              <div className="space-y-2">
                {todaysBookings.map((appointment) => (
                  <AppointmentRow
                    key={appointment.id}
                    appointment={appointment}
                  />
                ))}
              </div>
            )}
          </div>

          {!bookingsLoading && (
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[#EDE5D5] bg-[#FAF7F0] px-5 py-3">
              <p className="text-[11px] text-[#81745F]">
                {stats.todayCount} appointment
                {stats.todayCount === 1 ? "" : "s"} scheduled today
              </p>

              {stats.pendingCount > 0 && (
                <span className="rounded-full bg-[#F6E9CF] px-2.5 py-1 text-[10px] font-semibold text-[#9A6426]">
                  {stats.pendingCount} awaiting confirmation
                </span>
              )}
            </div>
          )}
        </section>

        {/* Recent activity */}

        <section className="overflow-hidden rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-sm">
          <div className="border-b border-[#EDE5D5] p-5">
            <h2 className="text-sm font-bold text-[#302719]">
              Recent activity
            </h2>
            <p className="mt-1 text-xs text-[#81745F]">
              Recent updates from your salon.
            </p>
          </div>

          <div className="p-5">
            {bookingsLoading ? (
              <PanelLoading />
            ) : activity.length === 0 ? (
              <EmptyState
                icon={<ChartBarIcon className="h-5 w-5 text-[#B4A78F]" />}
                title="No recent activity"
                description="New bookings and payments will appear here."
              />
            ) : (
              <div className="space-y-5">
                {activity.map((item, index) => (
                  <ActivityRow
                    key={`${item.type}-${index}`}
                    item={item}
                  />
                ))}
              </div>
            )}
          </div>

          <Link
            href="/dashboard/bookings"
            className="flex items-center justify-between border-t border-[#EDE5D5] bg-[#FAF7F0] px-5 py-3 text-xs font-semibold text-[#9A6426] transition-colors hover:text-[#80521F]"
          >
            View bookings
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </section>
      </div>

      {/* ------------------------------------------------------------------ */}
      {/* Upcoming appointments                                               */}
      {/* ------------------------------------------------------------------ */}

      <section className="overflow-hidden rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-sm">
        <div className="flex items-center justify-between gap-3 border-b border-[#EDE5D5] p-5">
          <div>
            <h2 className="text-sm font-bold text-[#302719]">
              Coming up
            </h2>
            <p className="mt-1 text-xs text-[#81745F]">
              Your next scheduled appointments.
            </p>
          </div>

          <Link
            href="/dashboard/bookings"
            className="inline-flex shrink-0 items-center gap-1.5 text-xs font-semibold text-[#9A6426] hover:text-[#80521F]"
          >
            All bookings
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>

        <div className="p-4 sm:p-5">
          {bookingsLoading ? (
            <PanelLoading />
          ) : upcomingBookings.length === 0 ? (
            <EmptyState
              icon={<CalendarDaysIcon className="h-6 w-6 text-[#B4A78F]" />}
              title="No upcoming appointments"
              description="New upcoming bookings will appear here."
            />
          ) : (
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-3">
              {upcomingBookings.slice(0, 3).map((appointment) => (
                <div
                  key={appointment.id}
                  className="rounded-xl border border-[#EEE6D9] bg-[#FFFEFB] p-4 transition-colors hover:bg-[#FAF7F0]"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <p className="text-[10px] font-semibold uppercase tracking-wider text-[#9A6426]">
                        {formatRelative(appointment.date)}
                      </p>
                      <p className="mt-1 text-sm font-bold text-[#302719]">
                        {formatTime(appointment.time)}
                      </p>
                    </div>

                    <BookingStatus status={appointment.status} />
                  </div>

                  <div className="mt-4 border-t border-[#EEE6D9] pt-3">
                    <p className="truncate text-sm font-semibold text-[#493A25]">
                      {appointment.clientName || "Client"}
                    </p>
                    <p className="mt-1 truncate text-xs text-[#81745F]">
                      {appointment.serviceName || "Service"}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ------------------------------------------------------------------ */}
      {/* Footer                                                              */}
      {/* ------------------------------------------------------------------ */}

      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-[#E6DDCA] pt-5">
        <p className="text-[11px] text-[#9A8E7A]">
          Your salon, beautifully managed.
        </p>

        <p className="text-[11px] text-[#9A8E7A]">
          KrownBraids · {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Reusable dashboard components                                              */
/* -------------------------------------------------------------------------- */

function PanelLoading() {
  return (
    <div className="flex justify-center py-10">
      <div className="h-6 w-6 animate-spin rounded-full border-2 border-[#E9D9A9] border-t-[#9A6426]" />
    </div>
  );
}

function EmptyState({
  icon,
  title,
  description,
  children,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  children?: React.ReactNode;
}) {
  return (
    <div className="py-9 text-center">
      <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-xl bg-[#FAF7F0]">
        {icon}
      </div>

      <p className="text-sm font-semibold text-[#493A25]">{title}</p>
      <p className="mt-1 text-xs text-[#81745F]">{description}</p>

      {children}
    </div>
  );
}

function AppointmentRow({
  appointment,
}: {
  appointment: DashboardBooking;
}) {
  const statusColor =
    appointment.status === "confirmed"
      ? "bg-[#91A987]"
      : appointment.status === "pending"
        ? "bg-[#D6A34F]"
        : "bg-[#B9A78B]";

  return (
    <div className="flex items-center gap-3 rounded-xl border border-[#F0EADD] bg-[#FFFEFB] p-3 transition-colors hover:bg-[#FAF7F0] sm:gap-4">
      <div className="w-[68px] shrink-0">
        <p className="text-xs font-bold tabular-nums text-[#493A25]">
          {formatTime(appointment.time)}
        </p>
      </div>

      <div className={`h-10 w-1 shrink-0 rounded-full ${statusColor}`} />

      <div className="min-w-0 flex-1">
        <p className="truncate text-sm font-semibold text-[#302719]">
          {appointment.clientName || "Client"}
        </p>

        <p className="mt-0.5 truncate text-xs text-[#81745F]">
          {appointment.serviceName || "Service"}
        </p>
      </div>

      <div className="shrink-0 text-right">
        <p className="text-xs font-semibold text-[#493A25]">
          {formatDuration(appointment.duration)}
        </p>

        <p
          className={`mt-1 text-[9px] font-bold uppercase tracking-wider ${
            appointment.status === "confirmed"
              ? "text-[#617D5C]"
              : appointment.status === "pending"
                ? "text-[#A7782D]"
                : "text-[#81745F]"
          }`}
        >
          {appointment.status}
        </p>
      </div>
    </div>
  );
}

function BookingStatus({ status }: { status: string }) {
  const styles =
    status === "confirmed"
      ? "bg-[#E8EEE4] text-[#617D5C]"
      : status === "pending"
        ? "bg-[#FBF2E1] text-[#A7782D]"
        : "bg-[#F1EEE7] text-[#81745F]";

  return (
    <span
      className={`rounded-full px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider ${styles}`}
    >
      {status}
    </span>
  );
}

function ActivityRow({ item }: { item: ActivityItem }) {
  const iconStyles =
    item.type === "pending"
      ? "bg-[#FBF2E1] text-[#A7782D]"
      : item.type === "confirmed"
        ? "bg-[#E8EEE4] text-[#617D5C]"
        : "bg-[#F8E9E1] text-[#B56F4C]";

  return (
    <div className="flex gap-3">
      <div
        className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconStyles}`}
      >
        {item.type === "pending" ? (
          <ClockIcon className="h-4 w-4" />
        ) : item.type === "confirmed" ? (
          <CheckCircleIcon className="h-4 w-4" />
        ) : (
          <BanknotesIcon className="h-4 w-4" />
        )}
      </div>

      <div className="min-w-0">
        <p className="text-xs font-medium leading-relaxed text-[#493A25]">
          {item.text}
        </p>

        <p className="mt-1 text-[10px] text-[#9A8E7A]">{item.time}</p>
      </div>
    </div>
  );
}
