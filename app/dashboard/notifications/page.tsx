
"use client";

import { useEffect, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import {
  BellIcon,
  CheckCircleIcon,
  XCircleIcon,
  ExclamationTriangleIcon,
  BanknotesIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  CreditCardIcon,
  ArrowPathIcon,
  CheckIcon,
  InboxIcon,
  ChevronRightIcon,
  SparklesIcon,
  ShieldCheckIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface ApiNotification {
  id: number;
  eventId: string;
  subject: string;
  message: string;
  read: boolean;
  createdAt: string;
  recipientType: string;
}

interface NotificationListResponse {
  notifications: ApiNotification[];
  unread: number;
}

type NotificationMeta = {
  icon: typeof BellIcon;
  accent: string;
  iconBackground: string;
  border: string;
  dot: string;
  label: string;
  href?: string;
};

/* ------------------------------------------------------------------ */
/* Notification appearance                                             */
/* ------------------------------------------------------------------ */

const FALLBACK_META: NotificationMeta = {
  icon: BellIcon,
  accent: "text-stone-600",
  iconBackground: "bg-stone-100",
  border: "border-stone-200",
  dot: "bg-stone-400",
  label: "Notification",
};

const TYPE_META: Record<string, NotificationMeta> = {
  SALON_APPROVED: {
    icon: CheckCircleIcon,
    accent: "text-emerald-700",
    iconBackground: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    label: "Approval",
    href: "/dashboard",
  },
  SALON_REJECTED: {
    icon: XCircleIcon,
    accent: "text-rose-700",
    iconBackground: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
    label: "Account update",
    href: "/rejected",
  },
  SALON_OWNER_EMAIL_VERIFICATION: {
    icon: ExclamationTriangleIcon,
    accent: "text-amber-700",
    iconBackground: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    label: "Verification",
  },
  SALON_OWNER_OTP: {
    icon: ShieldCheckIcon,
    accent: "text-blue-700",
    iconBackground: "bg-blue-50",
    border: "border-blue-200",
    dot: "bg-blue-500",
    label: "Security",
  },
  PAYMENT_CONFIRMATION: {
    icon: BanknotesIcon,
    accent: "text-emerald-700",
    iconBackground: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    label: "Payment",
    href: "/dashboard/subscription",
  },
  SUPPLIER_APPROVED: {
    icon: CheckCircleIcon,
    accent: "text-emerald-700",
    iconBackground: "bg-emerald-50",
    border: "border-emerald-200",
    dot: "bg-emerald-500",
    label: "Approval",
  },
  SUPPLIER_REJECTED: {
    icon: XCircleIcon,
    accent: "text-rose-700",
    iconBackground: "bg-rose-50",
    border: "border-rose-200",
    dot: "bg-rose-500",
    label: "Account update",
  },
  ADMIN_SALON_REGISTRATION: {
    icon: ShoppingBagIcon,
    accent: "text-amber-700",
    iconBackground: "bg-amber-50",
    border: "border-amber-200",
    dot: "bg-amber-500",
    label: "Registration",
  },
};

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

function getNotificationMeta(notification: ApiNotification): NotificationMeta {
  const subject = notification.subject.toLowerCase();
  const message = notification.message.toLowerCase();
  const content = `${subject} ${message}`;

  // Use recipientType when it actually matches a known event type.
  const directMatch = TYPE_META[notification.recipientType];

  if (directMatch) return directMatch;

  // Fall back to the notification content when recipientType
  // represents the recipient rather than the event.
  if (content.includes("reject")) {
    return {
      ...FALLBACK_META,
      icon: XCircleIcon,
      accent: "text-rose-700",
      iconBackground: "bg-rose-50",
      border: "border-rose-200",
      dot: "bg-rose-500",
      label: "Account update",
      href: "/rejected",
    };
  }

  if (content.includes("approv")) {
    return {
      ...FALLBACK_META,
      icon: CheckCircleIcon,
      accent: "text-emerald-700",
      iconBackground: "bg-emerald-50",
      border: "border-emerald-200",
      dot: "bg-emerald-500",
      label: "Approval",
      href: "/dashboard",
    };
  }

  if (
    content.includes("payment") ||
    content.includes("paid") ||
    content.includes("subscription") ||
    content.includes("invoice")
  ) {
    return {
      ...FALLBACK_META,
      icon: BanknotesIcon,
      accent: "text-emerald-700",
      iconBackground: "bg-emerald-50",
      border: "border-emerald-200",
      dot: "bg-emerald-500",
      label: "Payment",
      href: "/dashboard/subscription",
    };
  }

  if (
    content.includes("booking") ||
    content.includes("appointment") ||
    content.includes("reservation")
  ) {
    return {
      ...FALLBACK_META,
      icon: CalendarDaysIcon,
      accent: "text-blue-700",
      iconBackground: "bg-blue-50",
      border: "border-blue-200",
      dot: "bg-blue-500",
      label: "Booking",
      href: "/dashboard/bookings",
    };
  }

  if (
    content.includes("supplier") ||
    content.includes("product") ||
    content.includes("order") ||
    content.includes("marketplace")
  ) {
    return {
      ...FALLBACK_META,
      icon: ShoppingBagIcon,
      accent: "text-amber-700",
      iconBackground: "bg-amber-50",
      border: "border-amber-200",
      dot: "bg-amber-500",
      label: "Marketplace",
    };
  }

  if (
    content.includes("password") ||
    content.includes("security") ||
    content.includes("verification") ||
    content.includes("code")
  ) {
    return {
      ...FALLBACK_META,
      icon: CreditCardIcon,
      accent: "text-violet-700",
      iconBackground: "bg-violet-50",
      border: "border-violet-200",
      dot: "bg-violet-500",
      label: "Security",
    };
  }

  return FALLBACK_META;
}

function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();

  if (isNaN(then)) return "Just now";

  const diffSec = Math.floor((now - then) / 1000);

  if (diffSec < 60) return "Just now";

  const diffMin = Math.floor(diffSec / 60);

  if (diffMin < 60) {
    return `${diffMin} min ago`;
  }

  const diffHr = Math.floor(diffMin / 60);

  if (diffHr < 24) {
    return `${diffHr} hour${diffHr !== 1 ? "s" : ""} ago`;
  }

  const diffDay = Math.floor(diffHr / 24);

  if (diffDay === 1) return "Yesterday";

  if (diffDay < 7) {
    return `${diffDay} days ago`;
  }

  return new Date(iso).toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function formatFullDate(iso: string): string {
  const date = new Date(iso);

  if (isNaN(date.getTime())) return "";

  return date.toLocaleString("en-GB", {
    day: "numeric",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function NotificationsPage() {
  const router = useRouter();

  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingAll, setMarkingAll] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [filter, setFilter] = useState<"all" | "unread">("all");

  /* ---------------------------------------------------------------- */
  /* Fetch notifications                                               */
  /* ---------------------------------------------------------------- */

  const fetchNotifications = useCallback(
    async (showRefresh = false) => {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      if (showRefresh) {
        setRefreshing(true);
      } else {
        setLoading(true);
      }

      try {
        setError(null);

        const url =
          filter === "unread"
            ? "/api/auth/notifications?unread=true"
            : "/api/auth/notifications";

        const res = await fetch(url, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        });

        if (!res.ok) {
          throw new Error("Could not load notifications");
        }

        const data: NotificationListResponse = await res.json();

        setNotifications(data.notifications ?? []);
        setUnread(data.unread ?? 0);
      } catch (err) {
        console.error("Notification fetch error:", err);

        setError(
          err instanceof Error
            ? err.message
            : "Something went wrong while loading notifications"
        );
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [filter, router]
  );

  useEffect(() => {
    const pending = window.setTimeout(fetchNotifications, 0);
    return () => window.clearTimeout(pending);
  }, [fetchNotifications]);

  /* ---------------------------------------------------------------- */
  /* Mark individual notification as read                             */
  /* ---------------------------------------------------------------- */

  const handleItemClick = async (notification: ApiNotification) => {
    if (!notification.read) {
      // Optimistic UI update.
      setNotifications((prev) =>
        prev.map((item) =>
          item.id === notification.id
            ? { ...item, read: true }
            : item
        )
      );

      setUnread((current) => Math.max(0, current - 1));

      const token = localStorage.getItem("adminToken");

      if (token) {
        try {
          const res = await fetch(
            `/api/auth/notifications/${notification.id}/read`,
            {
              method: "PATCH",
              headers: {
                Authorization: `Bearer ${token}`,
              },
            }
          );

          if (!res.ok) {
            // Restore unread state if the request failed.
            setNotifications((prev) =>
              prev.map((item) =>
                item.id === notification.id
                  ? { ...item, read: false }
                  : item
              )
            );

            setUnread((current) => current + 1);
          }
        } catch {
          setNotifications((prev) =>
            prev.map((item) =>
              item.id === notification.id
                ? { ...item, read: false }
                : item
            )
          );

          setUnread((current) => current + 1);
        }
      }
    }

    const meta = getNotificationMeta(notification);
    const subject = notification.subject.toLowerCase();

    if (subject.includes("approved")) {
      router.push("/dashboard");
    } else if (subject.includes("rejected")) {
      router.push("/rejected");
    } else if (meta.href) {
      router.push(meta.href);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Mark all as read                                                  */
  /* ---------------------------------------------------------------- */

  const handleMarkAllRead = async () => {
    const token = localStorage.getItem("adminToken");

    if (!token || unread === 0 || markingAll) return;

    const previousNotifications = notifications;
    const previousUnread = unread;

    setMarkingAll(true);

    // Optimistic update.
    setNotifications((prev) =>
      prev.map((notification) => ({
        ...notification,
        read: true,
      }))
    );

    setUnread(0);

    try {
      const res = await fetch("/api/auth/notifications/read-all", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (!res.ok) {
        throw new Error("Could not mark notifications as read");
      }
    } catch (err) {
      console.error("Mark all as read error:", err);

      setNotifications(previousNotifications);
      setUnread(previousUnread);

      setError("Could not mark all notifications as read. Please try again.");
    } finally {
      setMarkingAll(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Derived values                                                    */
  /* ---------------------------------------------------------------- */

  const unreadInList = notifications.filter(
    (notification) => !notification.read
  ).length;

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <div className="w-full max-w-7xl mx-auto pb-10">
      {/* Page heading */}
      <div className="mb-7">
        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 mb-2">
              <span className="h-1.5 w-1.5 rounded-full bg-[#B78A45]" />
              <span className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#A17B45]">
                Your activity
              </span>
            </div>

            <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#35291F]">
              Notifications
            </h1>

            <p className="text-sm text-[#8B8177] mt-1.5">
              Stay up to date with your salon, bookings and account activity.
            </p>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => fetchNotifications(true)}
              disabled={refreshing || loading}
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#E9E0D5] bg-white text-[#65584B] text-sm font-medium hover:bg-[#FAF7F2] hover:border-[#DCCBB5] transition-all disabled:opacity-50"
            >
              <ArrowPathIcon
                className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
              />
              Refresh
            </button>

            {unread > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={markingAll}
                className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-[#35291F] text-white text-sm font-medium hover:bg-[#514033] transition-all disabled:opacity-50"
              >
                <CheckIcon className="h-4 w-4" />
                {markingAll ? "Updating..." : "Mark all read"}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6">
        <div className="relative overflow-hidden rounded-2xl border border-[#EAE1D6] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#93877B]">
                All notifications
              </p>
              <p className="text-2xl font-bold text-[#35291F] mt-1 tabular-nums">
                {loading ? "—" : notifications.length}
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-[#F7F0E7] flex items-center justify-center">
              <BellIcon className="h-5 w-5 text-[#A17B45]" />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#EAE1D6] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#93877B]">
                Unread notifications
              </p>
              <p className="text-2xl font-bold text-[#35291F] mt-1 tabular-nums">
                {loading ? "—" : unread}
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-[#FDF1E8] flex items-center justify-center">
              <InboxIcon className="h-5 w-5 text-[#C18450]" />
            </div>
          </div>
        </div>

        <div className="relative overflow-hidden rounded-2xl border border-[#EAE1D6] bg-white p-4">
          <div className="flex items-center justify-between gap-3">
            <div>
              <p className="text-xs font-medium text-[#93877B]">
                Unread on this page
              </p>
              <p className="text-2xl font-bold text-[#35291F] mt-1 tabular-nums">
                {loading ? "—" : unreadInList}
              </p>
            </div>

            <div className="h-11 w-11 rounded-xl bg-[#EDF3ED] flex items-center justify-center">
              <CheckCircleIcon className="h-5 w-5 text-[#64836A]" />
            </div>
          </div>
        </div>
      </div>

      {/* Notification panel */}
      <div className="rounded-2xl border border-[#E9E0D5] bg-white shadow-[0_4px_20px_rgba(68,48,28,0.04)] overflow-hidden">
        {/* Panel header */}
        <div className="px-4 sm:px-6 py-4 border-b border-[#F0EAE2]">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <h2 className="text-base font-semibold text-[#35291F]">
                Your inbox
              </h2>
              <p className="text-xs text-[#9A8E82] mt-0.5">
                Updates and important information about your account.
              </p>
            </div>

            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-[#F7F4EF] border border-[#EEE7DE] w-fit">
              <button
                type="button"
                onClick={() => setFilter("all")}
                className={`px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  filter === "all"
                    ? "bg-white text-[#49392C] shadow-sm border border-[#EAE1D6]"
                    : "text-[#93877B] hover:text-[#49392C]"
                }`}
              >
                All
              </button>

              <button
                type="button"
                onClick={() => setFilter("unread")}
                className={`inline-flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all ${
                  filter === "unread"
                    ? "bg-white text-[#49392C] shadow-sm border border-[#EAE1D6]"
                    : "text-[#93877B] hover:text-[#49392C]"
                }`}
              >
                Unread

                {unread > 0 && (
                  <span className="min-w-5 h-5 px-1.5 rounded-full bg-[#F2E6D5] text-[#9A713B] flex items-center justify-center text-[10px] font-bold">
                    {unread > 99 ? "99+" : unread}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {/* Content */}
        {loading ? (
          <div className="py-24 flex flex-col items-center justify-center">
            <div className="h-10 w-10 rounded-full border-[3px] border-[#EDE5D9] border-t-[#B78A45] animate-spin" />
            <p className="text-sm text-[#95887B] mt-4">
              Loading your notifications...
            </p>
          </div>
        ) : error ? (
          <div className="py-20 px-5 text-center">
            <div className="w-14 h-14 mx-auto mb-4 rounded-2xl bg-[#FCEDE9] border border-[#F3D5CC] flex items-center justify-center">
              <ExclamationTriangleIcon className="h-6 w-6 text-[#BC6758]" />
            </div>

            <h3 className="text-sm font-semibold text-[#49392C]">
              We couldn&apos;t load your notifications
            </h3>

            <p className="text-sm text-[#94877A] mt-1 max-w-sm mx-auto">
              {error}
            </p>

            <button
              type="button"
              onClick={() => fetchNotifications()}
              className="mt-5 inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#35291F] text-white text-sm font-medium hover:bg-[#514033] transition-colors"
            >
              <ArrowPathIcon className="h-4 w-4" />
              Try again
            </button>
          </div>
        ) : notifications.length === 0 ? (
          <div className="py-20 px-5 text-center">
            <div className="relative w-20 h-20 mx-auto mb-5 rounded-3xl bg-[#F8F3EC] border border-[#EEE4D8] flex items-center justify-center">
              <BellIcon className="h-9 w-9 text-[#B7A48E]" />

              <span className="absolute -right-1 -top-1 w-7 h-7 rounded-full bg-[#E9F0E8] border-2 border-white flex items-center justify-center">
                <CheckIcon className="h-3.5 w-3.5 text-[#64836A]" />
              </span>
            </div>

            <h3 className="text-base font-semibold text-[#49392C]">
              {filter === "unread"
                ? "You're all caught up"
                : "Your inbox is empty"}
            </h3>

            <p className="text-sm text-[#95887B] mt-1 max-w-sm mx-auto leading-relaxed">
              {filter === "unread"
                ? "There are no unread notifications at the moment. You're up to date."
                : "When something important happens with your salon or account, you'll find it here."}
            </p>

            {filter === "unread" && (
              <button
                type="button"
                onClick={() => setFilter("all")}
                className="mt-5 text-sm font-semibold text-[#A17B45] hover:text-[#795A32] transition-colors"
              >
                View all notifications
              </button>
            )}
          </div>
        ) : (
          <ul className="divide-y divide-[#F2ECE5]">
            {notifications.map((notification) => {
              const meta = getNotificationMeta(notification);
              const Icon = meta.icon;

              return (
                <li key={notification.id}>
                  <button
                    type="button"
                    onClick={() => handleItemClick(notification)}
                    className={`group w-full text-left px-4 sm:px-6 py-5 transition-all ${
                      notification.read
                        ? "bg-white hover:bg-[#FCFAF7]"
                        : "bg-[#FFFCF7] hover:bg-[#FBF6EE]"
                    }`}
                  >
                    <div className="flex items-start gap-3 sm:gap-4">
                      {/* Icon */}
                      <div
                        className={`relative h-11 w-11 sm:h-12 sm:w-12 shrink-0 rounded-2xl border ${meta.border} ${meta.iconBackground} flex items-center justify-center`}
                      >
                        <Icon className={`h-5 w-5 ${meta.accent}`} />

                        {!notification.read && (
                          <span className="absolute -top-1 -right-1 h-3 w-3 rounded-full bg-[#B78A45] border-2 border-white" />
                        )}
                      </div>

                      {/* Main content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3
                              className={`text-sm leading-snug ${
                                notification.read
                                  ? "font-medium text-[#65584B]"
                                  : "font-bold text-[#35291F]"
                              }`}
                            >
                              {notification.subject}
                            </h3>

                            {!notification.read && (
                              <span className="inline-flex items-center px-2 py-0.5 rounded-full bg-[#F4E8D8] text-[#9B713C] text-[9px] font-bold uppercase tracking-wider">
                                New
                              </span>
                            )}
                          </div>

                          <span
                            className="text-[11px] text-[#A69A8D] whitespace-nowrap"
                            title={formatFullDate(notification.createdAt)}
                          >
                            {formatRelativeTime(notification.createdAt)}
                          </span>
                        </div>

                        <p className="text-sm text-[#82766A] mt-1.5 leading-relaxed">
                          {notification.message}
                        </p>

                        <div className="flex items-center justify-between gap-3 mt-3">
                          <span className="inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-wider text-[#A18D76]">
                            <span className={`h-1.5 w-1.5 rounded-full ${meta.dot}`} />
                            {meta.label}
                          </span>

                          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#A17B45] opacity-0 group-hover:opacity-100 transition-opacity">
                            View
                            <ChevronRightIcon className="h-3.5 w-3.5" />
                          </span>
                        </div>
                      </div>
                    </div>
                  </button>
                </li>
              );
            })}
          </ul>
        )}

        {/* Panel footer */}
        {!loading && !error && notifications.length > 0 && (
          <div className="px-4 sm:px-6 py-3.5 bg-[#FCFAF7] border-t border-[#F0EAE2] flex items-center justify-between gap-3">
            <p className="text-[11px] text-[#A19589]">
              Showing {notifications.length} notification
              {notifications.length !== 1 ? "s" : ""}
            </p>

            <div className="flex items-center gap-1.5 text-[10px] font-medium text-[#A17B45]">
              <SparklesIcon className="h-3.5 w-3.5" />
              KrownBraids updates
            </div>
          </div>
        )}
      </div>

      {/* Footer */}
      <p className="text-center text-[10px] text-[#B0A498] mt-6 tracking-[0.15em] uppercase">
        KrownBraids · {new Date().getFullYear()}
      </p>
    </div>
  );
}
