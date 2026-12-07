
"use client";

import { useHydrated } from "@/lib/useHydrated";

import {
  useState,
  useRef,
  useCallback,
  useEffect,
  useMemo,
  type ComponentType,
  type SVGProps,
} from "react";

import { createPortal } from "react-dom";
import { useRouter } from "next/navigation";

import {
  BellIcon,
  BanknotesIcon,
  CreditCardIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from "@heroicons/react/24/outline";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

type BackendNotificationType =
  | "NEW_ADMIN_REGISTERED"
  | "SALON_OWNER_EMAIL_VERIFICATION"
  | "SALON_OWNER_OTP"
  | "PAYMENT_CONFIRMATION"
  | "ADMIN_SALON_REGISTRATION"
  | "SUPPLIER_EMAIL_VERIFICATION"
  | "SUPPLIER_PASSWORD_RESET"
  | "SUPPLIER_REJECTED"
  | "SUPPLIER_APPROVED"
  | "SALON_APPROVED"
  | "SALON_REJECTED";

interface ApiNotification {
  id: number;
  eventId: string;
  type: string;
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

interface NotificationMeta {
  icon: ComponentType<SVGProps<SVGSVGElement>>;
  color: string;
  background: string;
  border: string;
  href?: string;
}

/* -------------------------------------------------------------------------- */
/* Theme                                                                      */
/* -------------------------------------------------------------------------- */

const THEME = {
  heading: "#302719",
  body: "#74664F",
  muted: "#9A8D77",
  accent: "#9A6426",
  border: "#E6DDCA",
  surface: "#FFFEFB",
  soft: "#FDF8EF",
};

/* -------------------------------------------------------------------------- */
/* Notification visual mapping                                                */
/* -------------------------------------------------------------------------- */

const TYPE_META: Record<string, NotificationMeta> = {
  // Salon owner lifecycle

  SALON_APPROVED: {
    icon: CheckCircleIcon,
    color: "text-[#54734E]",
    background: "bg-[#EAF1E6]",
    border: "border-[#D4E2CD]",
    href: "/dashboard",
  },

  SALON_REJECTED: {
    icon: XCircleIcon,
    color: "text-[#A34E43]",
    background: "bg-[#F8E9E6]",
    border: "border-[#EBD2CC]",
    href: "/rejected",
  },

  SALON_OWNER_EMAIL_VERIFICATION: {
    icon: ExclamationTriangleIcon,
    color: "text-[#95651F]",
    background: "bg-[#F8EED9]",
    border: "border-[#EAD9B5]",
  },

  SALON_OWNER_OTP: {
    icon: CreditCardIcon,
    color: "text-[#8B7045]",
    background: "bg-[#F4EBDD]",
    border: "border-[#E8DCC6]",
  },

  PAYMENT_CONFIRMATION: {
    icon: BanknotesIcon,
    color: "text-[#54734E]",
    background: "bg-[#EAF1E6]",
    border: "border-[#D4E2CD]",
    href: "/dashboard/subscription",
  },

  // Suppliers

  SUPPLIER_APPROVED: {
    icon: CheckCircleIcon,
    color: "text-[#54734E]",
    background: "bg-[#EAF1E6]",
    border: "border-[#D4E2CD]",
  },

  SUPPLIER_REJECTED: {
    icon: XCircleIcon,
    color: "text-[#A34E43]",
    background: "bg-[#F8E9E6]",
    border: "border-[#EBD2CC]",
  },

  SUPPLIER_EMAIL_VERIFICATION: {
    icon: ExclamationTriangleIcon,
    color: "text-[#95651F]",
    background: "bg-[#F8EED9]",
    border: "border-[#EAD9B5]",
  },

  SUPPLIER_PASSWORD_RESET: {
    icon: CreditCardIcon,
    color: "text-[#8B7045]",
    background: "bg-[#F4EBDD]",
    border: "border-[#E8DCC6]",
  },

  // Admin

  NEW_ADMIN_REGISTERED: {
    icon: BellIcon,
    color: "text-[#8B7045]",
    background: "bg-[#F4EBDD]",
    border: "border-[#E8DCC6]",
  },

  ADMIN_SALON_REGISTRATION: {
    icon: BellIcon,
    color: "text-[#9A6426]",
    background: "bg-[#F8EED9]",
    border: "border-[#EAD9B5]",
    href: "/dashboard/admin/salons",
  },
};

const FALLBACK_META: NotificationMeta = {
  icon: BellIcon,
  color: "text-[#8B7E68]",
  background: "bg-[#F3EFE6]",
  border: "border-[#E6DDCA]",
};

/* -------------------------------------------------------------------------- */
/* Relative time                                                              */
/* -------------------------------------------------------------------------- */

function formatRelativeTime(iso: string): string {
  const now = Date.now();
  const then = new Date(iso).getTime();

  if (Number.isNaN(then)) {
    return "Just now";
  }

  const diffSec = Math.floor((now - then) / 1000);

  if (diffSec < 60) {
    return "Just now";
  }

  const diffMin = Math.floor(diffSec / 60);

  if (diffMin < 60) {
    return `${diffMin} min ago`;
  }

  const diffHr = Math.floor(diffMin / 60);

  if (diffHr < 24) {
    return `${diffHr} hour${diffHr !== 1 ? "s" : ""} ago`;
  }

  const diffDay = Math.floor(diffHr / 24);

  if (diffDay === 1) {
    return "Yesterday";
  }

  if (diffDay < 7) {
    return `${diffDay} days ago`;
  }

  const date = new Date(iso);

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
}

/* -------------------------------------------------------------------------- */
/* Notification Bell                                                          */
/* -------------------------------------------------------------------------- */

export function NotificationBell() {
  const router = useRouter();

  const [open, setOpen] = useState(false);
  const mounted = useHydrated();

  const [notifications, setNotifications] = useState<ApiNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loading, setLoading] = useState(false);

  const buttonRef = useRef<HTMLButtonElement>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const [dropdownPos, setDropdownPos] = useState({
    top: 0,
    right: 0,
  });

  /* ---------------------------------------------------------------------- */
  /* Fetch notifications                                                     */
  /* ---------------------------------------------------------------------- */

  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/auth/notifications", {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (!response.ok) {
        console.warn(
          "Failed to fetch notifications:",
          response.status
        );

        return;
      }

      const data: NotificationListResponse = await response.json();

      setNotifications(data.notifications ?? []);
      setUnread(data.unread ?? 0);
    } catch (error) {
      console.warn("Error loading notifications:", error);
    } finally {
      setLoading(false);
    }
  }, []);

  /* ---------------------------------------------------------------------- */
  /* Initial fetch and polling                                               */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    const pending = window.setTimeout(fetchNotifications, 0);

    const intervalId = window.setInterval(() => {
      fetchNotifications();
    }, 60_000);

    return () => {
      window.clearInterval(intervalId);
      window.clearTimeout(pending);
    };
  }, [fetchNotifications]);

  /* ---------------------------------------------------------------------- */
  /* Refetch when dropdown opens                                             */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!open) return;
    const pending = window.setTimeout(fetchNotifications, 0);
    return () => window.clearTimeout(pending);
  }, [open, fetchNotifications]);

  /* ---------------------------------------------------------------------- */
  /* Dropdown positioning                                                    */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!open || !buttonRef.current) {
      return;
    }

    const updatePosition = () => {
      if (!buttonRef.current) {
        return;
      }

      const rect = buttonRef.current.getBoundingClientRect();

      setDropdownPos({
        top: rect.bottom + 10,
        right: Math.max(
          12,
          window.innerWidth - rect.right
        ),
      });
    };

    updatePosition();

    window.addEventListener("resize", updatePosition);
    window.addEventListener("scroll", updatePosition, true);

    return () => {
      window.removeEventListener("resize", updatePosition);
      window.removeEventListener("scroll", updatePosition, true);
    };
  }, [open]);

  /* ---------------------------------------------------------------------- */
  /* Outside click and Escape                                                */
  /* ---------------------------------------------------------------------- */

  useEffect(() => {
    if (!open) {
      return;
    }

    const handleClick = (event: MouseEvent) => {
      const target = event.target as Node;

      if (
        buttonRef.current?.contains(target) ||
        dropdownRef.current?.contains(target)
      ) {
        return;
      }

      setOpen(false);
    };

    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };

    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleKey);

    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleKey);
    };
  }, [open]);

  /* ---------------------------------------------------------------------- */
  /* Notification actions                                                    */
  /* ---------------------------------------------------------------------- */

  const handleItemClick = async (notification: ApiNotification) => {
    // Optimistically update the interface.
    if (!notification.read) {
      setNotifications((previous) =>
        previous.map((item) =>
          item.id === notification.id
            ? { ...item, read: true }
            : item
        )
      );

      setUnread((previous) => Math.max(0, previous - 1));

      const token = localStorage.getItem("adminToken");

      if (token) {
        fetch(
          `/api/auth/notifications/${notification.id}/read`,
          {
            method: "PATCH",
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        ).catch(() => {
          // The next polling request will reconcile the state.
        });
      }
    }

    setOpen(false);

    const meta =
      TYPE_META[notification.type] ?? FALLBACK_META;

    if (meta.href) {
      router.push(meta.href);
    }
  };

  const handleMarkAllRead = async () => {
    setNotifications((previous) =>
      previous.map((notification) => ({
        ...notification,
        read: true,
      }))
    );

    setUnread(0);

    const token = localStorage.getItem("adminToken");

    if (!token) {
      return;
    }

    try {
      await fetch("/api/auth/notifications/read-all", {
        method: "PATCH",
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
    } catch {
      // The next polling request will reconcile the state.
    }
  };

  const handleViewAll = () => {
    setOpen(false);
    router.push("/dashboard/notifications");
  };

  /* ---------------------------------------------------------------------- */
  /* Derived values                                                          */
  /* ---------------------------------------------------------------------- */

  const visibleNotifications = useMemo(
    () => notifications.slice(0, 20),
    [notifications]
  );

  /* ---------------------------------------------------------------------- */
  /* Render                                                                  */
  /* ---------------------------------------------------------------------- */

  return (
    <>
      {/* ------------------------------------------------------------------ */}
      {/* Bell button                                                         */}
      {/* ------------------------------------------------------------------ */}

      <button
        ref={buttonRef}
        type="button"
        onClick={() => setOpen((previous) => !previous)}
        className={`
          relative flex h-10 w-10 items-center justify-center
          rounded-xl border transition-all duration-200
          focus:outline-none focus:ring-2 focus:ring-[#D6B77D]/50
          ${
            open
              ? "border-[#D6B77D] bg-[#F7EEDC] text-[#80521F]"
              : "border-transparent bg-transparent text-[#74664F] hover:border-[#E6DDCA] hover:bg-[#F7F1E6] hover:text-[#9A6426]"
          }
        `}
        aria-label={`Notifications${
          unread > 0 ? ` (${unread} unread)` : ""
        }`}
        aria-expanded={open}
        aria-haspopup="dialog"
      >
        <BellIcon className="h-[19px] w-[19px]" />

        {unread > 0 && (
          <span className="absolute -right-1 -top-1 flex h-[18px] min-w-[18px] items-center justify-center rounded-full border-2 border-[#FFFEFB] bg-[#9A6426] px-1 text-[9px] font-bold text-white shadow-sm">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {/* ------------------------------------------------------------------ */}
      {/* Dropdown portal                                                     */}
      {/* ------------------------------------------------------------------ */}

      {mounted &&
        open &&
        createPortal(
          <div
            ref={dropdownRef}
            role="dialog"
            aria-label="Notifications"
            className="
              fixed z-[250]
              flex max-h-[min(520px,calc(100vh-100px))]
              w-[min(360px,calc(100vw-24px))]
              flex-col overflow-hidden
              rounded-2xl border border-[#E6DDCA]
              bg-[#FFFEFB]
              shadow-[0_16px_50px_rgba(48,39,25,0.16)]
            "
            style={{
              top: dropdownPos.top,
              right: dropdownPos.right,
            }}
          >
            {/* ---------------------------------------------------------------- */}
            {/* Header                                                           */}
            {/* ---------------------------------------------------------------- */}

            <div className="flex shrink-0 items-center justify-between border-b border-[#EDE5D5] bg-[#FFFEFB] px-4 py-4">
              <div className="flex min-w-0 items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-[#E8D9BC] bg-[#F7EEDC] text-[#9A6426]">
                  <BellIcon className="h-[18px] w-[18px]" />
                </div>

                <div>
                  <h3 className="text-sm font-semibold text-[#302719]">
                    Notifications
                  </h3>

                  <p className="mt-0.5 text-[10px] text-[#9A8D77]">
                    Your latest account updates
                  </p>
                </div>

                {unread > 0 && (
                  <span className="ml-1 rounded-full border border-[#E8D9BC] bg-[#F8EED9] px-2 py-1 text-[10px] font-semibold text-[#95651F]">
                    {unread} new
                  </span>
                )}
              </div>

              <button
                type="button"
                onClick={() => setOpen(false)}
                className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-[#A0927C] transition-colors hover:bg-[#F5F0E7] hover:text-[#302719]"
                aria-label="Close notifications"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* Actions                                                          */}
            {/* ---------------------------------------------------------------- */}

            {unread > 0 && (
              <div className="flex shrink-0 items-center justify-between border-b border-[#F0EADD] bg-[#FDF8EF] px-4 py-2">
                <p className="text-[10px] text-[#8B7E68]">
                  You have unread updates
                </p>

                <button
                  type="button"
                  onClick={handleMarkAllRead}
                  className="text-[10px] font-semibold text-[#9A6426] transition-colors hover:text-[#80521F] hover:underline"
                >
                  Mark all as read
                </button>
              </div>
            )}

            {/* ---------------------------------------------------------------- */}
            {/* Notification list                                                */}
            {/* ---------------------------------------------------------------- */}

            <div className="custom-scrollbar min-h-0 flex-1 overflow-y-auto">
              {/* Loading */}

              {loading && visibleNotifications.length === 0 ? (
                <div className="px-4 py-12 text-center">
                  <div className="mx-auto h-7 w-7 animate-spin rounded-full border-[3px] border-[#EADCC4] border-t-[#9A6426]" />

                  <p className="mt-3 text-xs font-medium text-[#74664F]">
                    Loading notifications...
                  </p>
                </div>
              ) : visibleNotifications.length === 0 ? (
                /* Empty state */

                <div className="px-5 py-12 text-center">
                  <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EDE5D5] bg-[#FDF8EF]">
                    <BellIcon className="h-6 w-6 text-[#B4A487]" />
                  </div>

                  <p className="text-sm font-semibold text-[#302719]">
                    You&apos;re all caught up
                  </p>

                  <p className="mx-auto mt-1.5 max-w-[220px] text-xs leading-relaxed text-[#8B7E68]">
                    There are no notifications to show right now. We&apos;ll let you know when something needs your attention.
                  </p>
                </div>
              ) : (
                /* Notification items */

                <div>
                  {visibleNotifications.map((notification) => {
                    const meta =
                      TYPE_META[notification.type] ?? FALLBACK_META;

                    const Icon = meta.icon;

                    return (
                      <button
                        key={notification.id}
                        type="button"
                        onClick={() =>
                          handleItemClick(notification)
                        }
                        className={`
                          group flex w-full gap-3
                          border-b border-[#F0EADD]
                          px-4 py-3.5 text-left
                          transition-colors
                          ${
                            notification.read
                              ? "bg-[#FFFEFB] hover:bg-[#FAF7F0]"
                              : "bg-[#FDF8EF] hover:bg-[#F8F0E1]"
                          }
                        `}
                      >
                        {/* Type icon */}

                        <div
                          className={`
                            mt-0.5 flex h-9 w-9 shrink-0
                            items-center justify-center
                            rounded-xl border
                            ${meta.background}
                            ${meta.border}
                          `}
                        >
                          <Icon
                            className={`h-[17px] w-[17px] ${meta.color}`}
                          />
                        </div>

                        {/* Notification content */}

                        <div className="min-w-0 flex-1">
                          <div className="flex items-start justify-between gap-2">
                            <p
                              className={`
                                min-w-0 truncate text-[12px]
                                ${
                                  notification.read
                                    ? "font-medium text-[#74664F]"
                                    : "font-semibold text-[#302719]"
                                }
                              `}
                            >
                              {notification.subject}
                            </p>

                            {!notification.read && (
                              <span
                                className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-[#B78339]"
                                aria-label="Unread"
                              />
                            )}
                          </div>

                          <p className="mt-1 line-clamp-2 text-[11px] leading-[1.6] text-[#81745F]">
                            {notification.message}
                          </p>

                          <p className="mt-2 text-[10px] font-medium text-[#A0927C]">
                            {formatRelativeTime(notification.createdAt)}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>

            {/* ---------------------------------------------------------------- */}
            {/* Footer                                                           */}
            {/* ---------------------------------------------------------------- */}

            <button
              type="button"
              onClick={handleViewAll}
              className="flex shrink-0 items-center justify-center gap-2 border-t border-[#EDE5D5] bg-[#FDF8EF] px-4 py-3 text-[11px] font-semibold text-[#9A6426] transition-colors hover:bg-[#F7EEDC] hover:text-[#80521F]"
            >
              View all notifications

              <span aria-hidden="true">→</span>
            </button>
          </div>,
          document.body
        )}
    </>
  );
}
