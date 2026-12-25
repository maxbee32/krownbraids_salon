
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";

import {
  CalendarIcon,
  ClockIcon,
  UserIcon,
  PhoneIcon,
  EnvelopeIcon,
  CheckCircleIcon,
  XCircleIcon,
  MagnifyingGlassIcon,
  ArrowPathIcon,
  EyeIcon,
  XMarkIcon,
  CurrencyPoundIcon,
  ScissorsIcon,
  NoSymbolIcon,
  CalendarDaysIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BanknotesIcon,
  PhotoIcon,
  KeyIcon,
} from "@heroicons/react/24/outline";

import { CheckIcon as CheckIconSolid } from "@heroicons/react/24/solid";
import { BookingImageLink } from "@/app/components/BookingImageLink";
import { resolveBookingImageUrl } from "@/lib/imageUrl";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type BookingStatus =
  | "pending"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "no-show";

interface Booking {
  id: string;
  serviceId: string;
  serviceName: string;
  salonId: string;
  clientName: string;
  clientEmail: string;
  clientPhone: string;
  date: string;
  time: string;
  duration: number;
  amount: number;
  status: BookingStatus;
  notes?: string;
  originalStatus?: string;
  paymentStatus?: string | null;
  referenceImages?: string[] | null;
}

type StatusFilter = "all" | BookingStatus;
type ViewMode = "upcoming" | "day";

type IconComponent = React.ComponentType<
  React.SVGProps<SVGSVGElement>
>;

/* -------------------------------------------------------------------------- */
/* Date and formatting helpers                                                */
/* -------------------------------------------------------------------------- */

const toISODate = (date: Date) => {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");

  return `${year}-${month}-${day}`;
};

const addDays = (isoDate: string, delta: number) => {
  const date = new Date(`${isoDate}T00:00:00`);
  date.setDate(date.getDate() + delta);

  return toISODate(date);
};

const formatLongDate = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00`);

  return date.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

const formatShortDate = (isoDate: string) => {
  const date = new Date(`${isoDate}T00:00:00`);

  return date.toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
};

const formatTime = (time: string) => {
  if (!time.includes(":")) return time;

  const [hours, minutes] = time.split(":");
  const hour = Number.parseInt(hours, 10);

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

const isToday = (date: string) =>
  date === toISODate(new Date());

const relativeDayLabel = (isoDate: string) => {
  const today = toISODate(new Date());

  if (isoDate === today) return "Today";
  if (isoDate === addDays(today, 1)) return "Tomorrow";
  if (isoDate === addDays(today, -1)) return "Yesterday";

  return new Date(`${isoDate}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });
};

const mapBackendStatus = (status: string): BookingStatus => {
  const normalized = (status ?? "").toUpperCase();

  if (normalized === "PENDING") return "pending";
  if (normalized === "CONFIRMED") return "confirmed";
  if (normalized === "COMPLETED") return "completed";

  if (normalized === "CANCELLED" || normalized === "REJECTED") {
    return "cancelled";
  }

  if (normalized === "NO_SHOW") return "no-show";

  return "pending";
};

const toBackendStatus = (status: BookingStatus): string => {
  switch (status) {
    case "pending":
      return "PENDING";
    case "confirmed":
      return "CONFIRMED";
    case "completed":
      return "COMPLETED";
    case "cancelled":
      return "CANCELLED";
    case "no-show":
      return "NO_SHOW";
    default:
      return "PENDING";
  }
};

/* -------------------------------------------------------------------------- */
/* Design system                                                              */
/* -------------------------------------------------------------------------- */

const STATUS_META: Record<
  BookingStatus,
  {
    label: string;
    text: string;
    bg: string;
    border: string;
    dot: string;
    icon: IconComponent;
  }
> = {
  pending: {
    label: "Pending",
    text: "text-[#95651F]",
    bg: "bg-[#F8F0E2]",
    border: "border-[#EADCC3]",
    dot: "bg-[#C69A4E]",
    icon: ClockIcon,
  },
  confirmed: {
    label: "Confirmed",
    text: "text-[#54765B]",
    bg: "bg-[#EEF4EC]",
    border: "border-[#DCE8D8]",
    dot: "bg-[#729267]",
    icon: CheckIconSolid,
  },
  completed: {
    label: "Completed",
    text: "text-[#54765B]",
    bg: "bg-[#EEF4EC]",
    border: "border-[#DCE8D8]",
    dot: "bg-[#729267]",
    icon: CheckCircleIcon,
  },
  cancelled: {
    label: "Cancelled",
    text: "text-[#A34E43]",
    bg: "bg-[#FBF0ED]",
    border: "border-[#EBD2CC]",
    dot: "bg-[#B96A5B]",
    icon: XCircleIcon,
  },
  "no-show": {
    label: "No-show",
    text: "text-[#81745F]",
    bg: "bg-[#F4F0E8]",
    border: "border-[#E8E0D2]",
    dot: "bg-[#A0927C]",
    icon: NoSymbolIcon,
  },
};

const inputClass =
  "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-4 py-2.5 text-sm text-[#302719] placeholder:text-[#A0927C] outline-none transition focus:border-[#B98A4B] focus:ring-2 focus:ring-[#D6B77D]/25";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#80521F] focus:outline-none focus:ring-2 focus:ring-[#D6B77D]/50 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-4 py-2.5 text-sm font-medium text-[#74664F] transition hover:border-[#D6B77D] hover:bg-[#FDF8EF] hover:text-[#302719] disabled:cursor-not-allowed disabled:opacity-50";

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function BookingsPage() {
  const router = useRouter();

  const [bookings, setBookings] = useState<Booking[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<StatusFilter>("all");
  const [searchTerm, setSearchTerm] = useState("");

  const [selectedBooking, setSelectedBooking] =
    useState<Booking | null>(null);

  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>("upcoming");
  const [selectedDate, setSelectedDate] = useState<string>(
    toISODate(new Date())
  );

  /* ---------------------------------------------------------------------- */
  /* Fetch bookings                                                         */
  /* ---------------------------------------------------------------------- */

  const fetchBookings = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch("/api/auth/bookings/salon", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (response.status === 401 || response.status === 403) {
        router.push("/login");
        return;
      }

      if (!response.ok) {
        throw new Error("Failed to load bookings");
      }

      const data: {
        id: string | number; salonId?: string | number; serviceId?: string; serviceName?: string;
        customerName?: string; customerEmail?: string; customerPhone?: string; appointmentDate?: string;
        appointmentTime?: string; durationMinutes?: number; servicePrice?: number | string;
        status: string; notes?: string; paymentStatus?: string; referenceImages?: Booking["referenceImages"];
      }[] = await response.json();

      const mapped: Booking[] = data.map((booking) => ({
        id: String(booking.id),
        serviceId: booking.serviceId ?? "",
        serviceName: booking.serviceName ?? "",
        salonId: String(booking.salonId ?? ""),
        clientName: booking.customerName ?? "",
        clientEmail: booking.customerEmail ?? "",
        clientPhone: booking.customerPhone ?? "",
        date: booking.appointmentDate ?? "",
        time: (booking.appointmentTime ?? "").slice(0, 5),
        duration: booking.durationMinutes ?? 0,
        amount: Number(booking.servicePrice ?? 0),
        originalStatus: booking.status,
        status: mapBackendStatus(booking.status),
        notes: booking.notes ?? "",
        paymentStatus: booking.paymentStatus ?? null,
        referenceImages: booking.referenceImages ?? null,
      }));

      setBookings(mapped);
      const url = new URL(window.location.href);
      const target = url.searchParams.get("booking");
      if (target) {
        const match = mapped.find(item => item.id === target);
        if (match) setSelectedBooking(match);
        url.searchParams.delete("booking");
        window.history.replaceState(window.history.state, "", url.toString());
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);

      setError(
        err instanceof Error ? err.message : "Failed to load bookings"
      );
    } finally {
      setLoading(false);
    }
  }, [router]);

  useEffect(() => {
    const pending = window.setTimeout(fetchBookings, 0);
    const refresh = () => { void fetchBookings(); };
    window.addEventListener("kb:booking-refresh", refresh);
    return () => {
      window.removeEventListener("kb:booking-refresh", refresh);
      window.clearTimeout(pending);
    };
  }, [fetchBookings]);

  useEffect(() => {
    const handler = () => {
      setSelectedBooking(null);
      setSuccessMessage(null);
      setError(null);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Derived data                                                           */
  /* ---------------------------------------------------------------------- */

  const today = toISODate(new Date());

  const visibleBookings = useMemo(() => {
    if (viewMode === "upcoming") {
      return bookings
        .filter((booking) => booking.date >= today)
        .sort((a, b) => {
          const dateComparison = a.date.localeCompare(b.date);

          return dateComparison !== 0
            ? dateComparison
            : a.time.localeCompare(b.time);
        });
    }

    return bookings
      .filter((booking) => booking.date === selectedDate)
      .sort((a, b) => a.time.localeCompare(b.time));
  }, [bookings, selectedDate, viewMode, today]);

  const stats = useMemo(
    () => ({
      total: visibleBookings.length,

      pending: visibleBookings.filter(
        (booking) => booking.status === "pending"
      ).length,

      confirmed: visibleBookings.filter(
        (booking) => booking.status === "confirmed"
      ).length,

      completed: visibleBookings.filter(
        (booking) => booking.status === "completed"
      ).length,

      cancelled: visibleBookings.filter(
        (booking) => booking.status === "cancelled"
      ).length,

      noShow: visibleBookings.filter(
        (booking) => booking.status === "no-show"
      ).length,

      revenue: visibleBookings
        .filter((booking) => booking.status === "completed")
        .reduce((sum, booking) => sum + booking.amount, 0),
    }),
    [visibleBookings]
  );

  const filteredBookings = useMemo(() => {
    let result = [...visibleBookings];

    if (activeTab !== "all") {
      result = result.filter((booking) => booking.status === activeTab);
    }

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      result = result.filter(
        (booking) =>
          booking.clientName.toLowerCase().includes(term) ||
          booking.serviceName.toLowerCase().includes(term) ||
          booking.clientEmail.toLowerCase().includes(term) ||
          booking.clientPhone.includes(term)
      );
    }

    return result;
  }, [visibleBookings, activeTab, searchTerm]);

  /* ---------------------------------------------------------------------- */
  /* Update booking status                                                  */
  /* ---------------------------------------------------------------------- */

  const [decision, setDecision] = useState<{ booking: Booking; next: BookingStatus } | null>(null);
  const handleStatusChange = async (bookingId: string, next: BookingStatus) => {
    const booking = bookings.find(item => item.id === bookingId);
    if (!booking) return;
    if (next === "cancelled" || next === "pending") {
      setDecision({ booking, next });
      return;
    }
    await applyStatus(bookingId, next);
  };

  const applyStatus = async (
    bookingId: string,
    newStatus: BookingStatus
  ) => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(
        `/api/auth/bookings/salon/${bookingId}/status?status=${toBackendStatus(
          newStatus
        )}`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!response.ok) {
        const responseError = await response.json().catch(() => ({}));

        throw new Error(responseError.error ?? responseError.message ?? "Failed to update");
      }

      setBookings((previous) =>
        previous.map((booking) =>
          booking.id === bookingId
            ? { ...booking, status: newStatus, originalStatus: toBackendStatus(newStatus) }
            : booking
        )
      );

      setError(null);
      setActiveTab("all");
      setSuccessMessage(newStatus === "pending" ? "Booking restored to pending. Review it before confirming." : "Booking marked as " + newStatus + ".");
      window.dispatchEvent(new Event("kb:status-changed"));

      window.setTimeout(() => {
        setSuccessMessage(null);
      }, 3000);
    } catch (err) {
      console.error(err);

      setError(
        err instanceof Error ? err.message : "Failed to update booking"
      );
    }
  };

  const upcomingCount = bookings.filter(
    (booking) => booking.date >= today
  ).length;

  const todayCount = bookings.filter(
    (booking) => booking.date === today
  ).length;

  const tabs: {
    id: StatusFilter;
    label: string;
    count: number;
  }[] = [
    { id: "all", label: "All bookings", count: stats.total },
    { id: "pending", label: "Pending", count: stats.pending },
    { id: "confirmed", label: "Confirmed", count: stats.confirmed },
    { id: "completed", label: "Completed", count: stats.completed },
    { id: "cancelled", label: "Cancelled", count: stats.cancelled },
    { id: "no-show", label: "No-show", count: stats.noShow },
  ];

  /* ---------------------------------------------------------------------- */
  /* Loading                                                                */
  /* ---------------------------------------------------------------------- */

  if (loading) {
    return (
      <div className="flex min-h-[360px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-[#EADCC3] border-t-[#9A6426]" />

          <p className="mt-4 text-sm font-medium text-[#74664F]">
            Loading your bookings
          </p>

          <p className="mt-1 text-xs text-[#A0927C]">
            Preparing your appointment diary
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------------- */
  /* Render                                                                 */
  /* ---------------------------------------------------------------------- */

  return (
    <>
      <div className="space-y-6">
        {/* Page heading */}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <div className="flex items-center gap-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#9A6426]" />

              <p className="text-[10px] font-bold uppercase tracking-[0.17em] text-[#9A6426]">
                Appointment management
              </p>
            </div>

            <h1 className="mt-2 text-2xl font-bold tracking-tight text-[#302719] md:text-3xl">
              Bookings
            </h1>

            <p className="mt-1 text-sm text-[#81745F]">
              {viewMode === "upcoming"
                ? "Keep track of upcoming appointments and manage your bookings."
                : "Manage your appointment diary, one day at a time."}
            </p>
          </div>

          <button
            type="button"
            onClick={fetchBookings}
            className={secondaryButtonClass}
          >
            <ArrowPathIcon className="h-4 w-4" />
            Refresh bookings
          </button>
        </div>

        {/* Success message */}

        {successMessage && (
          <div className="flex items-center gap-3 rounded-xl border border-[#DCE8D8] bg-[#EEF4EC] px-4 py-3">
            <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#54765B]" />

            <p className="text-sm font-medium text-[#54765B]">
              {successMessage}
            </p>

            <button
              type="button"
              onClick={() => setSuccessMessage(null)}
              className="ml-auto rounded-lg p-1 text-[#729267] transition hover:bg-white/70"
              aria-label="Dismiss success message"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* Error message */}

        {error && (
          <div className="flex items-center gap-3 rounded-xl border border-[#EBD2CC] bg-[#FBF0ED] px-4 py-3">
            <XCircleIcon className="h-5 w-5 shrink-0 text-[#A34E43]" />

            <p className="text-sm text-[#A34E43]">{error}</p>

            <button
              type="button"
              onClick={() => setError(null)}
              className="ml-auto rounded-lg p-1 text-[#A34E43] transition hover:bg-white/70"
              aria-label="Dismiss error"
            >
              <XMarkIcon className="h-4 w-4" />
            </button>
          </div>
        )}

        {/* View selector */}

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => setViewMode("upcoming")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              viewMode === "upcoming"
                ? "border-[#E8D9BC] bg-[#F7EEDC] text-[#80521F]"
                : "border-[#E6DDCA] bg-[#FFFEFB] text-[#74664F] hover:bg-[#FDF8EF]"
            }`}
          >
            <CalendarIcon className="h-4 w-4" />

            Upcoming

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] ${
                viewMode === "upcoming"
                  ? "bg-[#EADCC3] text-[#80521F]"
                  : "bg-[#F4F0E8] text-[#81745F]"
              }`}
            >
              {upcomingCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setViewMode("day")}
            className={`inline-flex items-center gap-2 rounded-xl border px-4 py-2.5 text-sm font-semibold transition ${
              viewMode === "day"
                ? "border-[#E8D9BC] bg-[#F7EEDC] text-[#80521F]"
                : "border-[#E6DDCA] bg-[#FFFEFB] text-[#74664F] hover:bg-[#FDF8EF]"
            }`}
          >
            <CalendarDaysIcon className="h-4 w-4" />

            Day view

            <span
              className={`rounded-full px-2 py-0.5 text-[10px] ${
                viewMode === "day"
                  ? "bg-[#EADCC3] text-[#80521F]"
                  : "bg-[#F4F0E8] text-[#81745F]"
              }`}
            >
              {todayCount} today
            </span>
          </button>
        </div>

        {/* Day navigator */}

        {viewMode === "day" && (
          <section className="rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-4 shadow-[0_2px_12px_rgba(48,39,25,0.03)] md:p-5">
            <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7D5B5] bg-[#F4E8D1]">
                  <CalendarDaysIcon className="h-5 w-5 text-[#9A6426]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A6426]">
                    {relativeDayLabel(selectedDate)}
                  </p>

                  <p className="mt-0.5 truncate text-sm font-semibold text-[#302719]">
                    {formatLongDate(selectedDate)}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <div className="flex items-center gap-1 rounded-xl border border-[#E6DDCA] bg-[#FDF8EF] p-1">
                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDate(addDays(selectedDate, -1))
                    }
                    className="rounded-lg p-2 text-[#74664F] transition hover:bg-white hover:text-[#302719]"
                    aria-label="Previous day"
                  >
                    <ChevronLeftIcon className="h-4 w-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setSelectedDate(today)}
                    disabled={isToday(selectedDate)}
                    className="rounded-lg px-3 py-2 text-xs font-semibold text-[#80521F] transition hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Today
                  </button>

                  <button
                    type="button"
                    onClick={() =>
                      setSelectedDate(addDays(selectedDate, 1))
                    }
                    className="rounded-lg p-2 text-[#74664F] transition hover:bg-white hover:text-[#302719]"
                    aria-label="Next day"
                  >
                    <ChevronRightIcon className="h-4 w-4" />
                  </button>
                </div>

                <label className="relative">
                  <span className="sr-only">Select booking date</span>

                  <CalendarIcon className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#9A6426]" />

                  <input
                    type="date"
                    value={selectedDate}
                    onChange={(event) =>
                      setSelectedDate(event.target.value)
                    }
                    className="rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] py-2.5 pl-9 pr-3 text-sm text-[#302719] outline-none transition focus:border-[#B98A4B] focus:ring-2 focus:ring-[#D6B77D]/25"
                  />
                </label>
              </div>
            </div>
          </section>
        )}

        {/* Statistics */}

        <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
          <StatCard
            label={
              viewMode === "upcoming"
                ? "Upcoming bookings"
                : isToday(selectedDate)
                  ? "Today's bookings"
                  : "Bookings on this day"
            }
            value={stats.total.toString()}
            icon={CalendarIcon}
            tone="gold"
          />

          <StatCard
            label="Pending approval"
            value={stats.pending.toString()}
            icon={ClockIcon}
            tone="amber"
          />

          <StatCard
            label="Confirmed"
            value={stats.confirmed.toString()}
            icon={CheckIconSolid}
            tone="sage"
          />

          <StatCard
            label="Completed revenue"
            value={formatCurrency(stats.revenue)}
            icon={BanknotesIcon}
            tone="neutral"
          />
        </div>

        {/* Search */}

        <section className="rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-4 shadow-[0_2px_12px_rgba(48,39,25,0.025)]">
          <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-sm font-semibold text-[#302719]">
                Find a booking
              </h2>

              <p className="mt-0.5 text-xs text-[#81745F]">
                Search by customer, service, email or phone number.
              </p>
            </div>

            <div className="relative w-full sm:max-w-sm">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A0927C]" />

              <input
                type="search"
                placeholder="Search bookings..."
                value={searchTerm}
                onChange={(event) => setSearchTerm(event.target.value)}
                className={`${inputClass} pl-10`}
              />
            </div>
          </div>
        </section>

        {/* Status filters */}

        <div>
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#302719]">
              Booking status
            </h2>

            <span className="text-xs text-[#A0927C]">
              {filteredBookings.length} results
            </span>
          </div>

          <div className="flex gap-2 overflow-x-auto pb-2">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;

              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
                    active
                      ? "border-[#E8D9BC] bg-[#F7EEDC] text-[#80521F]"
                      : "border-[#E6DDCA] bg-[#FFFEFB] text-[#74664F] hover:bg-[#FDF8EF]"
                  }`}
                >
                  {tab.label}

                  <span
                    className={`rounded-full px-1.5 py-0.5 text-[10px] ${
                      active
                        ? "bg-[#EADCC3] text-[#80521F]"
                        : "bg-[#F4F0E8] text-[#81745F]"
                    }`}
                  >
                    {tab.count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Booking list */}

        {filteredBookings.length === 0 ? (
          <EmptyState
            viewMode={viewMode}
            date={selectedDate}
            hasSearch={searchTerm.trim().length > 0}
            hasFilter={activeTab !== "all"}
          />
        ) : (
          <div className="space-y-3">
            {filteredBookings.map((booking) => (
              <BookingRow
                key={booking.id}
                booking={booking}
                viewMode={viewMode}
                onView={() => setSelectedBooking(booking)}
                onStatusChange={handleStatusChange}
              />
            ))}
          </div>
        )}
      </div>

      {decision && (
        <dialog ref={node => { if (node && !node.open) node.showModal(); }}
          aria-labelledby="booking-decision" onCancel={() => setDecision(null)}
          className="fixed inset-0 m-auto w-[92vw] max-w-sm rounded-2xl bg-white p-6 text-[#372719] shadow-xl backdrop:bg-black/40">
          <h2 id="booking-decision" className="text-lg font-bold">
            {decision.next === "cancelled" ? "Cancel" : "Restore"} booking #{decision.booking.id}?
          </h2>
          <p className="mt-3 text-sm">{decision.booking.serviceName} · {decision.booking.date} at {decision.booking.time}</p>
          <p className="my-4 text-sm">{decision.next === "cancelled"
            ? "This releases the time slot. Cancelling here does not issue a refund."
            : "Check that the customer still wants this appointment and no refund is pending. This returns it to Pending without collecting payment."}</p>
          <div className="flex justify-end gap-3">
            <button type="button" onClick={() => setDecision(null)}>Go back</button>
            <button type="button" className="rounded-xl bg-[#472F20] px-4 py-2 text-white"
              onClick={() => { setDecision(null); void applyStatus(decision.booking.id, decision.next); }}>
              {decision.next === "cancelled" ? "Cancel booking" : "Restore to pending"}
            </button>
          </div>
        </dialog>
      )}
      {/* Booking details */}

      {selectedBooking && (
        <BookingDetailsModal
          booking={selectedBooking}
          onClose={() => setSelectedBooking(null)}
          onStatusChange={handleStatusChange}
          onRefresh={fetchBookings}
        />
      )}
    </>
  );
}

/* -------------------------------------------------------------------------- */
/* Stat card                                                                  */
/* -------------------------------------------------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  icon: IconComponent;
  tone: "gold" | "amber" | "sage" | "neutral";
}) {
  const tones = {
    gold: {
      background: "bg-[#F8E4D3]",
      iconBackground: "bg-[#EFA77F]",
    },
    amber: {
      background: "bg-[#F6E7C5]",
      iconBackground: "bg-[#D9B36D]",
    },
    sage: {
      background: "bg-[#E8EBDD]",
      iconBackground: "bg-[#A8B99D]",
    },
    neutral: {
      background: "bg-[#E5E9E9]",
      iconBackground: "bg-[#93A9AD]",
    },
  };

  const style = tones[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-black/[0.04] ${style.background} p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(48,39,25,0.08)]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[10px] font-bold uppercase tracking-[0.1em] text-[#74664F]">
            {label}
          </p>

          <p className="mt-3 break-words text-2xl font-bold tracking-tight text-[#302719]">
            {value}
          </p>
        </div>

        <div
          className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${style.iconBackground} text-white shadow-sm transition-transform duration-300 group-hover:rotate-6 group-hover:scale-105`}
        >
          <Icon className="h-5 w-5" />
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Booking row                                                                */
/* -------------------------------------------------------------------------- */

function BookingRow({
  booking,
  viewMode,
  onView,
  onStatusChange,
}: {
  booking: Booking;
  viewMode: ViewMode;
  onView: () => void;
  onStatusChange: (id: string, status: BookingStatus) => void;
}) {
  const meta = STATUS_META[booking.status];

  const showDate = viewMode === "upcoming" && !isToday(booking.date);

  return (
    <article className="group rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-4 shadow-[0_2px_12px_rgba(48,39,25,0.025)] transition hover:border-[#D6B77D] hover:shadow-[0_5px_18px_rgba(48,39,25,0.06)] md:p-5">
      <div className="flex flex-col gap-4 lg:flex-row lg:items-center">
        {/* Appointment time */}

        <div className="flex items-center gap-3 lg:w-28 lg:shrink-0 lg:flex-col lg:items-start lg:gap-1">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#FDF5EA] text-[#9A6426] lg:hidden">
            <ClockIcon className="h-5 w-5" />
          </div>

          <div>
            <p className="font-mono text-lg font-bold tracking-tight text-[#80521F]">
              {formatTime(booking.time)}
            </p>

            {showDate ? (
              <p className="mt-0.5 text-[11px] font-semibold text-[#9A6426]">
                {formatShortDate(booking.date)}
              </p>
            ) : (
              <p className="mt-0.5 text-[11px] text-[#A0927C]">
                {booking.duration} minutes
              </p>
            )}

            {showDate && (
              <p className="mt-0.5 text-[10px] text-[#A0927C]">
                {booking.duration} minutes
              </p>
            )}
          </div>
        </div>

        <div className="hidden h-14 w-px shrink-0 bg-[#EDE5D5] lg:block" />

        {/* Client and service */}

        <div className="flex min-w-0 flex-1 items-start gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-[#E7D5B5] bg-[#F4E8D1]">
            <UserIcon className="h-5 w-5 text-[#9A6426]" />
          </div>

          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center gap-2">
              <h3 className="truncate text-sm font-bold text-[#302719]">
                {booking.clientName || "Unnamed client"}
              </h3>

              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2 py-1 text-[10px] font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
              >
                <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                {meta.label}
              </span>

              {booking.referenceImages &&
                booking.referenceImages.length > 0 && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-[#F4F0E8] px-2 py-1 text-[10px] font-medium text-[#74664F]">
                    <PhotoIcon className="h-3 w-3" />
                    {booking.referenceImages.length} photos
                  </span>
                )}
            </div>

            <p className="mt-1 truncate text-sm font-medium text-[#74664F]">
              {booking.serviceName || "Service not specified"}
            </p>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-[#A0927C]">
              <span className="inline-flex items-center gap-1.5">
                <EnvelopeIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden max-w-[180px] truncate sm:inline">
                  {booking.clientEmail || "No email"}
                </span>
                <span className="sm:hidden">Email</span>
              </span>

              <span className="inline-flex items-center gap-1.5">
                <PhoneIcon className="h-3.5 w-3.5 shrink-0" />
                <span className="hidden sm:inline">
                  {booking.clientPhone || "No phone"}
                </span>
                <span className="sm:hidden">Phone</span>
              </span>

              <span className="inline-flex items-center gap-1.5 font-semibold text-[#80521F]">
                <CurrencyPoundIcon className="h-3.5 w-3.5" />
                {formatCurrency(booking.amount)}
              </span>
            </div>
          </div>
        </div>

        {/* Actions */}

        <div className="flex flex-wrap items-center gap-2 border-t border-[#EDE5D5] pt-3 lg:border-0 lg:pt-0">
          {booking.status === "pending" && (
            <>
              <ActionButton
                onClick={() => onStatusChange(booking.id, "confirmed")}
                variant="success"
                icon={CheckIconSolid}
                label="Confirm"
              />

              <ActionButton
                onClick={() => onStatusChange(booking.id, "cancelled")}
                variant="danger"
                icon={XCircleIcon}
                label="Cancel"
              />
            </>
          )}

          {booking.status === "confirmed" && (
            <ActionButton
              onClick={() => onStatusChange(booking.id, "cancelled")}
              variant="danger"
              icon={XCircleIcon}
              label="Cancel"
            />
          )}

          {booking.originalStatus === "CANCELLED" && (
            <ActionButton
              onClick={() => onStatusChange(booking.id, "pending")}
              variant="neutral"
              icon={ArrowPathIcon}
              label="Restore"
            />
          )}

          <button
            type="button"
            onClick={onView}
            className="inline-flex h-9 items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-3 text-xs font-semibold text-[#74664F] transition hover:border-[#D6B77D] hover:bg-[#FDF8EF] hover:text-[#80521F]"
            title="View booking details"
          >
            <EyeIcon className="h-4 w-4" />
            <span className="sm:hidden">Details</span>
            <span className="hidden sm:inline">View</span>
          </button>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Action button                                                              */
/* -------------------------------------------------------------------------- */

function ActionButton({
  onClick,
  variant,
  icon: Icon,
  label,
}: {
  onClick: () => void;
  variant: "success" | "danger" | "neutral";
  icon: IconComponent;
  label: string;
}) {
  const styles = {
    success:
      "border-[#DCE8D8] bg-[#EEF4EC] text-[#54765B] hover:bg-[#E4EEE1]",
    danger:
      "border-[#EBD2CC] bg-[#FBF0ED] text-[#A34E43] hover:bg-[#F7E7E2]",
    neutral:
      "border-[#E6DDCA] bg-[#F4F0E8] text-[#74664F] hover:bg-[#EDE5D5]",
  };

  return (
    <button
      type="button"
      onClick={onClick}
      className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-2 text-xs font-semibold transition ${styles[variant]}`}
    >
      <Icon className="h-3.5 w-3.5" />
      {label}
    </button>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

function EmptyState({
  viewMode,
  date,
  hasSearch,
  hasFilter,
}: {
  viewMode: ViewMode;
  date: string;
  hasSearch: boolean;
  hasFilter: boolean;
}) {
  const title =
    viewMode === "upcoming"
      ? "No upcoming bookings"
      : `No bookings for ${relativeDayLabel(date).toLowerCase()}`;

  return (
    <div className="rounded-2xl border border-dashed border-[#DCCFB8] bg-[#FFFEFB] px-5 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#E7D5B5] bg-[#FDF5EA]">
        <CalendarDaysIcon className="h-8 w-8 text-[#9A6426]" />
      </div>

      <h3 className="mt-5 text-base font-bold text-[#302719]">
        {hasSearch
          ? "No matching bookings"
          : hasFilter
            ? "No bookings in this category"
            : title}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-relaxed text-[#81745F]">
        {hasSearch
          ? "Try another search term or clear your search to see more bookings."
          : hasFilter
            ? 'Try selecting "All bookings" to see every appointment.'
            : viewMode === "upcoming"
              ? "New appointments from your clients will appear here."
              : "There are no appointments scheduled for this date. Use the date controls to check another day."}
      </p>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Booking details modal                                                      */
/* -------------------------------------------------------------------------- */

function BookingDetailsModal({
  booking,
  onClose,
  onStatusChange,
  onRefresh,
}: {
  booking: Booking;
  onClose: () => void;
  onStatusChange: (id: string, status: BookingStatus) => void;
  onRefresh: () => void;
}) {
  const meta = STATUS_META[booking.status];
  const StatusIcon = meta.icon;

  const [otpRequested, setOtpRequested] = useState(false);
  const [otp, setOtp] = useState("");
  const [otpError, setOtpError] = useState<string | null>(null);
  const [otpLoading, setOtpLoading] = useState(false);
  const [requestLoading, setRequestLoading] = useState(false);

  /* ---------------------------------------------------------------------- */
  /* Request completion code                                                */
  /* ---------------------------------------------------------------------- */

  const handleRequestCode = async () => {
    setRequestLoading(true);
    setOtpError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(
        `/api/auth/bookings/salon/${booking.id}/request-completion`,
        {
          method: "POST",
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? "Could not send code");
      }

      setOtpRequested(true);
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : "Could not send code"
      );
    } finally {
      setRequestLoading(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /* Verify completion code                                                 */
  /* ---------------------------------------------------------------------- */

  const handleVerifyCode = async () => {
    if (otp.length !== 6) {
      setOtpError("Enter the 6-digit code");
      return;
    }

    setOtpLoading(true);
    setOtpError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const response = await fetch(
        `/api/auth/bookings/salon/${booking.id}/verify-completion`,
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ otp }),
          cache: "no-store",
        }
      );

      const data = await response.json().catch(() => ({}));

      if (!response.ok) {
        throw new Error(data.error ?? "Invalid code");
      }

      await onRefresh();
      onClose();
    } catch (err) {
      setOtpError(
        err instanceof Error ? err.message : "Invalid code"
      );
    } finally {
      setOtpLoading(false);
    }
  };

  /* ---------------------------------------------------------------------- */
  /* Modal                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-[#302719]/45 p-0 backdrop-blur-[3px] sm:items-center sm:p-4 md:pl-72"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="booking-details-title"
        className="flex max-h-[92dvh] w-full max-w-xl flex-col overflow-hidden rounded-t-3xl border border-[#E6DDCA] bg-[#FFFEFB] shadow-[0_20px_60px_rgba(48,39,25,0.2)] sm:rounded-3xl"
      >
        {/* Modal header */}

        <div className="flex shrink-0 items-center justify-between border-b border-[#EDE5D5] bg-[#FFFEFB] px-5 py-4 sm:px-6">
          <div className="min-w-0">
            <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#9A6426]">
              Appointment information
            </p>

            <h2
              id="booking-details-title"
              className="mt-1 text-lg font-bold text-[#302719]"
            >
              Booking details
            </h2>

            <p className="mt-0.5 text-xs text-[#81745F]">
              {formatTime(booking.time)} · {booking.duration} minutes
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-[#E6DDCA] p-2 text-[#74664F] transition hover:bg-[#FDF8EF] hover:text-[#302719]"
            aria-label="Close booking details"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Scrollable content */}

        <div className="custom-scrollbar flex-1 space-y-4 overflow-y-auto p-5 sm:p-6">
          {/* Status */}

          <div
            className={`inline-flex items-center gap-2 rounded-full border px-3 py-1.5 text-xs font-semibold ${meta.bg} ${meta.text} ${meta.border}`}
          >
            <StatusIcon className="h-3.5 w-3.5" />
            {meta.label}
          </div>

          {/* Client information */}

          <DetailSection title="Client information">
            <div className="space-y-3">
              <InfoRow
                icon={UserIcon}
                value={booking.clientName || "Not provided"}
              />

              <InfoRow
                icon={EnvelopeIcon}
                value={booking.clientEmail || "Not provided"}
              />

              <InfoRow
                icon={PhoneIcon}
                value={booking.clientPhone || "Not provided"}
              />
            </div>
          </DetailSection>

          {/* Service information */}

          <DetailSection title="Appointment details">
            <div className="space-y-3">
              <InfoRow
                icon={ScissorsIcon}
                value={booking.serviceName || "Not specified"}
              />

              <InfoRow
                icon={CalendarIcon}
                value={formatLongDate(booking.date)}
              />

              <InfoRow
                icon={ClockIcon}
                value={`${formatTime(booking.time)} · ${booking.duration} minutes`}
              />

              <InfoRow
                icon={CurrencyPoundIcon}
                value={formatCurrency(booking.amount)}
                accent
              />
            </div>
          </DetailSection>

          {/* Payment information */}

          {booking.paymentStatus && (
            <DetailSection title="Payment">
              <p className="text-sm font-medium text-[#74664F]">
                {booking.paymentStatus}
              </p>
            </DetailSection>
          )}

          {/* Notes */}

          {booking.notes && (
            <DetailSection title="Customer notes">
              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#74664F]">
                {booking.notes}
              </p>
            </DetailSection>
          )}

          {/* Reference images */}

          {booking.referenceImages &&
            booking.referenceImages.length > 0 && (
              <DetailSection
                title={`Reference photos (${booking.referenceImages.length})`}
              >
                <div className="grid grid-cols-3 gap-2 sm:grid-cols-4">
                  {booking.referenceImages.map((filename, index) => {
                    const url = resolveBookingImageUrl(
                      booking.id,
                      filename
                    );

                    return (
                      <BookingImageLink
                        key={`${filename}-${index}`}
                        url={url}
                              tokenKey="adminToken"
                        className="group relative aspect-square overflow-hidden rounded-xl border border-[#E6DDCA] bg-[#F4F0E8] transition hover:border-[#B98A4B]"
                      >
                        {(imageUrl) => <>
                              {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={imageUrl}
                          alt={`Booking reference ${index + 1}`}
                          className="h-full w-full object-cover transition duration-300 group-hover:scale-105"
                        />

                        <div className="absolute inset-0 flex items-center justify-center bg-[#302719]/0 transition group-hover:bg-[#302719]/20">
                          <EyeIcon className="h-5 w-5 text-white opacity-0 transition group-hover:opacity-100" />
                        </div>
                      </>}
                            </BookingImageLink>
                    );
                  })}
                </div>
              </DetailSection>
            )}

          {/* OTP verification */}

          {otpRequested && (
            <div className="rounded-2xl border border-[#E8D9BC] bg-[#FDF8EF] p-4">
              <div className="flex items-center gap-2">
                <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#F4E8D1] text-[#9A6426]">
                  <KeyIcon className="h-4 w-4" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#80521F]">
                    Verify appointment completion
                  </h3>

                  <p className="text-[11px] text-[#81745F]">
                    Customer verification required
                  </p>
                </div>
              </div>

              <p className="mt-3 text-xs leading-relaxed text-[#74664F]">
                A 6-digit code was sent to{" "}
                <span className="font-semibold text-[#302719]">
                  {booking.clientEmail}
                </span>
                . Ask the customer for the code and enter it below.
              </p>

              <div className="mt-3 flex gap-2">
                <input
                  type="text"
                  inputMode="numeric"
                  autoComplete="one-time-code"
                  maxLength={6}
                  value={otp}
                  onChange={(event) => {
                    setOtp(
                      event.target.value.replace(/\D/g, "").slice(0, 6)
                    );
                    setOtpError(null);
                  }}
                  placeholder="000000"
                  aria-label="Six-digit completion code"
                  className="min-w-0 flex-1 rounded-xl border border-[#E6DDCA] bg-white px-3 py-2.5 text-center font-mono text-lg tracking-[0.4em] text-[#302719] outline-none transition placeholder:text-[#C2B69F] focus:border-[#B98A4B] focus:ring-2 focus:ring-[#D6B77D]/25"
                />

                <button
                  type="button"
                  onClick={handleVerifyCode}
                  disabled={otp.length !== 6 || otpLoading}
                  className={primaryButtonClass}
                >
                  {otpLoading ? "Verifying..." : "Verify"}
                </button>
              </div>

              {otpError && (
                <p className="mt-2 text-xs font-medium text-[#A34E43]">
                  {otpError}
                </p>
              )}
            </div>
          )}

          {!otpRequested && otpError && (
            <div className="rounded-xl border border-[#EBD2CC] bg-[#FBF0ED] px-3 py-2.5">
              <p className="text-xs font-medium text-[#A34E43]">
                {otpError}
              </p>
            </div>
          )}
        </div>

        {/* Modal footer */}

        <div className="flex shrink-0 flex-wrap gap-2 border-t border-[#EDE5D5] bg-[#FFFEFB] px-5 py-4 sm:px-6">
          <button
            type="button"
            onClick={onClose}
            className={`${secondaryButtonClass} flex-1`}
          >
            Close
          </button>

          {booking.status === "pending" && (
            <>
              <button
                type="button"
                onClick={() => {
                  onStatusChange(booking.id, "confirmed");
                  onClose();
                }}
                className="flex-1 rounded-xl border border-[#DCE8D8] bg-[#EEF4EC] px-3 py-2.5 text-sm font-semibold text-[#54765B] transition hover:bg-[#E4EEE1]"
              >
                Confirm booking
              </button>

              <button
                type="button"
                onClick={() => {
                  onStatusChange(booking.id, "cancelled");
                  onClose();
                }}
                className="flex-1 rounded-xl border border-[#EBD2CC] bg-[#FBF0ED] px-3 py-2.5 text-sm font-semibold text-[#A34E43] transition hover:bg-[#F7E7E2]"
              >
                Cancel
              </button>
            </>
          )}

          {booking.status === "confirmed" && !otpRequested && (
            <>
              <button
                type="button"
                onClick={handleRequestCode}
                disabled={requestLoading}
                className={`${primaryButtonClass} flex-1`}
              >
                <KeyIcon className="h-4 w-4" />

                {requestLoading ? "Sending code..." : "Complete with code"}
              </button>

              <button
                type="button"
                onClick={() => {
                  onStatusChange(booking.id, "cancelled");
                  onClose();
                }}
                className="flex-1 rounded-xl border border-[#EBD2CC] bg-[#FBF0ED] px-3 py-2.5 text-sm font-semibold text-[#A34E43] transition hover:bg-[#F7E7E2]"
              >
                Cancel
              </button>
            </>
          )}

          {booking.originalStatus === "CANCELLED" && (
            <button
              type="button"
              onClick={() => {
                onStatusChange(booking.id, "pending");
                onClose();
              }}
              className={`${secondaryButtonClass} flex-1`}
            >
              <ArrowPathIcon className="h-4 w-4" />
              Restore booking
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal section                                                              */
/* -------------------------------------------------------------------------- */

function DetailSection({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-[#E6DDCA] bg-[#FDFBF6] p-4">
      <h3 className="mb-3 text-[10px] font-bold uppercase tracking-[0.13em] text-[#9A6426]">
        {title}
      </h3>

      {children}
    </section>
  );
}

/* -------------------------------------------------------------------------- */
/* Modal information row                                                      */
/* -------------------------------------------------------------------------- */

function InfoRow({
  icon: Icon,
  value,
  accent,
}: {
  icon: IconComponent;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <Icon
        className={`h-4 w-4 shrink-0 ${
          accent ? "text-[#9A6426]" : "text-[#A0927C]"
        }`}
      />

      <span
        className={`min-w-0 truncate text-sm ${
          accent
            ? "font-semibold text-[#80521F]"
            : "text-[#74664F]"
        }`}
      >
        {value}
      </span>
    </div>
  );
}
