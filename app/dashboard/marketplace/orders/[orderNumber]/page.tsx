
"use client";

import { useState, useEffect } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowLeftIcon,
  CheckCircleIcon,
  ClockIcon,
  TruckIcon,
  XCircleIcon,
  PhotoIcon,
  MapPinIcon,
  CreditCardIcon,
  ClipboardDocumentListIcon,
  ArrowTopRightOnSquareIcon,
  ShieldCheckIcon,
  ArrowPathIcon,
  ExclamationCircleIcon,
  ShoppingBagIcon,
} from "@heroicons/react/24/outline";

/* -------------------------------------------------------------------------- */
/* Image URL normaliser                                                       */
/* -------------------------------------------------------------------------- */

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (
    url.startsWith("/api/uploads/") ||
    url.startsWith("blob:") ||
    url.startsWith("data:")
  ) {
    return url;
  }

  const suppliersIdx = url.indexOf("/images/suppliers/");
  if (suppliersIdx !== -1) {
    const rest = url.substring(
      suppliersIdx + "/images/suppliers/".length
    );
    const clean = rest.startsWith("products/")
      ? rest.slice("products/".length)
      : rest;
    return `/api/uploads/${clean}`;
  }

  const uploadsProductsIdx = url.indexOf("/uploads/products/");
  if (uploadsProductsIdx !== -1) {
    return `/api/uploads/${url.substring(
      uploadsProductsIdx + "/uploads/products/".length
    )}`;
  }

  if (url.startsWith("/uploads/")) return `/api${url}`;
  if (url.startsWith("uploads/")) return `/api/${url}`;

  const bareMatch = url.match(
    /^\/?([a-zA-Z0-9_-]+)\/([^/]+\.(?:jpe?g|png|webp|gif|avif|svg))$/i
  );

  if (bareMatch) {
    return `/api/uploads/${bareMatch[1]}/${bareMatch[2]}`;
  }

  if (url.startsWith("http://") || url.startsWith("https://")) {
    return url;
  }

  return url;
};

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface OrderItem {
  productId?: string;
  productName?: string;
  firstItemName?: string;
  imageUrl?: string | null;
  thumbnailUrl?: string | null;
  unitPrice?: number;
  quantity?: number;
  lineTotal?: number;
}

interface OrderDetail {
  id: number;
  orderNumber: string;
  status: string;
  subtotal?: number;
  shipping?: number;
  total: number;
  currency?: string;
  createdAt: string;
  paidAt?: string | null;
  fulfilledAt?: string | null;
  deliveredAt?: string | null;
  paymentReference?: string | null;
  shippingName?: string;
  shippingAddress?: string;
  shippingPhone?: string;
  shippingCity?: string;
  shippingPostalCode?: string;
  shippingCountry?: string;
  shippingNotes?: string;
  items?: OrderItem[];
  itemCount?: number;
  firstItemName?: string;
  thumbnailUrl?: string | null;
  trackingNumber?: string | null;
}

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const formatCurrency = (
  amount: number | undefined | null,
  currency = "GBP"
) => {
  const safeAmount = Number(amount ?? 0);

  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency || "GBP",
    }).format(Number.isFinite(safeAmount) ? safeAmount : 0);
  } catch {
    return `£${safeAmount.toFixed(2)}`;
  }
};

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";

  const date = new Date(iso);

  return isNaN(date.getTime())
    ? "—"
    : date.toLocaleDateString("en-GB", {
        day: "numeric",
        month: "short",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
};

function trackingUrl(
  trackingNumber: string | null | undefined
): string | null {
  if (!trackingNumber) return null;

  const tracking = trackingNumber.toUpperCase().trim();

  if (/^[A-Z]{2}\d{9}[A-Z]{2}$/.test(tracking)) {
    return `https://www.royalmail.com/track-your-item#/tracking-results/${tracking}`;
  }

  if (/^\d{14}$/.test(tracking)) {
    return `https://track.dpd.co.uk/parcels/${tracking}`;
  }

  if (/^\d{16}$/.test(tracking)) {
    return `https://www.evri.com/track/parcel/${tracking}`;
  }

  if (/^1Z[A-Z0-9]{16}$/.test(tracking)) {
    return `https://www.ups.com/track?tracknum=${tracking}`;
  }

  if (/^\d{12}$/.test(tracking)) {
    return `https://www.fedex.com/fedextrack/?trknbr=${tracking}`;
  }

  return null;
}

function statusLabel(status: string): string {
  switch (status?.toUpperCase()) {
    case "PENDING_PAYMENT":
      return "Awaiting payment";
    case "PAID":
      return "Payment confirmed";
    case "FULFILLED":
      return "Shipped";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
    case "REFUNDED":
      return "Refunded";
    default:
      return status || "Unknown";
  }
}

function StatusIcon({ status }: { status: string }) {
  const className = "h-4 w-4";

  switch (status?.toUpperCase()) {
    case "DELIVERED":
      return <CheckCircleIcon className={className} />;
    case "FULFILLED":
      return <TruckIcon className={className} />;
    case "PAID":
      return <ShieldCheckIcon className={className} />;
    case "CANCELLED":
    case "REFUNDED":
      return <XCircleIcon className={className} />;
    default:
      return <ClockIcon className={className} />;
  }
}

function getStatusStyle(status: string) {
  switch (status?.toUpperCase()) {
    case "DELIVERED":
    case "PAID":
      return "bg-emerald-50 text-emerald-700 border-emerald-200";

    case "FULFILLED":
      return "bg-blue-50 text-blue-700 border-blue-200";

    case "PENDING_PAYMENT":
      return "bg-amber-50 text-amber-800 border-amber-200";

    case "CANCELLED":
    case "REFUNDED":
      return "bg-red-50 text-red-700 border-red-200";

    default:
      return "bg-stone-100 text-stone-600 border-stone-200";
  }
}

/* -------------------------------------------------------------------------- */
/* Reusable UI                                                                */
/* -------------------------------------------------------------------------- */

function SectionCard({
  title,
  subtitle,
  icon,
  children,
  className = "",
}: {
  title: string;
  subtitle?: string;
  icon: React.ReactNode;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <section
      className={`rounded-2xl border border-[#eee8dc] bg-white shadow-[0_4px_20px_rgba(55,40,20,0.035)] ${className}`}
    >
      <div className="flex items-start gap-3 border-b border-[#f1ede5] px-5 py-4 sm:px-6">
        <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3e9] text-[#a78342]">
          {icon}
        </div>

        <div className="min-w-0">
          <h2 className="text-sm font-bold text-[#302b24]">{title}</h2>
          {subtitle && (
            <p className="mt-0.5 text-xs text-[#999184]">{subtitle}</p>
          )}
        </div>
      </div>

      <div className="p-5 sm:p-6">{children}</div>
    </section>
  );
}

function TimelineItem({
  title,
  date,
  completed,
  last = false,
}: {
  title: string;
  date?: string | null;
  completed: boolean;
  last?: boolean;
}) {
  return (
    <div className="relative flex gap-3">
      <div className="flex flex-col items-center">
        <div
          className={`z-10 flex h-7 w-7 shrink-0 items-center justify-center rounded-full border ${
            completed
              ? "border-[#c8a66b] bg-[#c8a66b] text-white"
              : "border-[#e9e3d8] bg-white text-[#c6bca9]"
          }`}
        >
          {completed ? (
            <CheckCircleIcon className="h-4 w-4" />
          ) : (
            <span className="h-2 w-2 rounded-full bg-current" />
          )}
        </div>

        {!last && (
          <div
            className={`my-1 min-h-[26px] w-px ${
              completed ? "bg-[#c8a66b]" : "bg-[#e9e3d8]"
            }`}
          />
        )}
      </div>

      <div className="min-w-0 pb-4">
        <p
          className={`text-sm font-semibold ${
            completed ? "text-[#393329]" : "text-[#a49b8e]"
          }`}
        >
          {title}
        </p>

        {date && (
          <p className="mt-1 text-xs text-[#a49b8e]">
            {formatDate(date)}
          </p>
        )}

        {!completed && (
          <p className="mt-1 text-xs text-[#b3aa9d]">
            Awaiting update
          </p>
        )}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function OrderDetailPage() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  /* ------------------------------------------------------------------------ */
  /* Fetch order                                                              */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    if (!orderNumber) return;

    let active = true;

    const fetchOrder = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("adminToken");

        const response = await fetch(
          `/api/auth/marketplace/orders/${encodeURIComponent(orderNumber)}`,
          {
            headers: {
              Authorization: `Bearer ${token ?? ""}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          throw new Error(
            response.status === 404
              ? "We couldn't find this order."
              : `Unable to load order (${response.status}).`
          );
        }

        const responseData = await response.json();

        // Support both a raw order and a wrapped response.
        const orderData =
          responseData?.data?.order ??
          responseData?.data ??
          responseData?.order ??
          responseData;

        if (!orderData || !orderData.orderNumber) {
          throw new Error("The server returned an invalid order response.");
        }

        if (active) {
          setOrder(orderData);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error ? err.message : "Unable to load order."
          );
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    fetchOrder();

    return () => {
      active = false;
    };
  }, [orderNumber]);

  /* ------------------------------------------------------------------------ */
  /* Confirm receipt                                                          */
  /* ------------------------------------------------------------------------ */

  const handleConfirmReceived = async () => {
    if (!order || confirming) return;

    const confirmed = window.confirm(
      "Please confirm that you have received this order."
    );

    if (!confirmed) return;

    setConfirming(true);
    setConfirmError(null);

    try {
      const token = localStorage.getItem("adminToken");

      const response = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}/confirm-received`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token ?? ""}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const responseData = await response.json().catch(() => ({}));

        throw new Error(
          responseData.error ||
            responseData.message ||
            `Failed to confirm receipt (${response.status})`
        );
      }

      const refreshed = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token ?? ""}`,
          },
          cache: "no-store",
        }
      );

      if (refreshed.ok) {
        const responseData = await refreshed.json();

        const orderData =
          responseData?.data?.order ??
          responseData?.data ??
          responseData?.order ??
          responseData;

        if (orderData?.orderNumber) {
          setOrder(orderData);
        }
      }
    } catch (err) {
      setConfirmError(
        err instanceof Error
          ? err.message
          : "Could not confirm receipt."
      );
    } finally {
      setConfirming(false);
    }
  };

  /* ------------------------------------------------------------------------ */
  /* Loading state                                                            */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return (
      <div className="min-h-[65vh] bg-[#faf9f6] px-4 py-16">
        <div className="mx-auto max-w-4xl">
          <div className="animate-pulse space-y-5">
            <div className="h-4 w-24 rounded bg-[#eee9df]" />
            <div className="h-24 rounded-2xl bg-white" />
            <div className="grid gap-5 lg:grid-cols-3">
              <div className="h-64 rounded-2xl bg-white lg:col-span-2" />
              <div className="h-64 rounded-2xl bg-white" />
            </div>
          </div>

          <div className="mt-6 flex items-center justify-center gap-2 text-sm text-[#9b907e]">
            <ArrowPathIcon className="h-4 w-4 animate-spin" />
            Loading your order...
          </div>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Error state                                                              */
  /* ------------------------------------------------------------------------ */

  if (error || !order) {
    return (
      <div className="min-h-[65vh] bg-[#faf9f6] px-4 py-16">
        <div className="mx-auto max-w-md rounded-2xl border border-[#eee8dc] bg-white p-8 text-center shadow-sm">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-red-50 text-red-500">
            <ExclamationCircleIcon className="h-7 w-7" />
          </div>

          <h2 className="mt-5 text-lg font-bold text-[#302b24]">
            Unable to load order
          </h2>

          <p className="mt-2 text-sm text-[#8f877b]">
            {error ?? "We couldn't find this order."}
          </p>

          <Link
            href="/dashboard/marketplace/orders"
            className="mt-6 inline-flex items-center justify-center gap-2 rounded-xl bg-[#b18b4d] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#96713b]"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Derived values                                                           */
  /* ------------------------------------------------------------------------ */

  const status = order.status?.toUpperCase() ?? "";
  const items = Array.isArray(order.items) ? order.items : [];

  const shipped = !!order.fulfilledAt || status === "FULFILLED";
  const delivered = status === "DELIVERED" || !!order.deliveredAt;

  const canConfirm = shipped && !delivered && status === "FULFILLED";

  const courierLink = trackingUrl(order.trackingNumber);
  const currency = order.currency || "GBP";

  const itemCount =
    items.reduce(
      (total, item) => total + Number(item.quantity ?? 1),
      0
    ) || order.itemCount || 0;

  const subtotal =
    order.subtotal ??
    items.reduce(
      (total, item) =>
        total +
        Number(
          item.lineTotal ??
            Number(item.unitPrice ?? 0) * Number(item.quantity ?? 1)
        ),
      0
    );

  const shipping = Number(order.shipping ?? 0);
  const total = Number(order.total ?? subtotal + shipping);

  const showTimeline = status !== "CANCELLED" && status !== "REFUNDED";

  const paymentComplete =
    !!order.paidAt ||
    ["PAID", "FULFILLED", "DELIVERED"].includes(status);

  const fallbackImage = proxyImageUrl(
    order.thumbnailUrl
  );

  return (
    <div className="min-h-screen bg-[#faf9f6] px-4 py-6 sm:px-6 lg:px-8">
      <div className="mx-auto max-w-7xl">

        {/* Back navigation */}
        <Link
          href="/dashboard/marketplace/orders"
          className="mb-5 inline-flex items-center gap-2 text-sm font-medium text-[#887d6e] transition hover:text-[#a78342]"
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to all orders
        </Link>

        {/* Header */}
        <div className="mb-6 overflow-hidden rounded-2xl border border-[#eee6d8] bg-white shadow-[0_5px_25px_rgba(55,40,20,0.04)]">
          <div className="h-1.5 bg-gradient-to-r from-[#9d793f] via-[#d4b77f] to-[#9d793f]" />

          <div className="flex flex-col justify-between gap-5 p-5 sm:flex-row sm:items-center sm:p-7">
            <div className="min-w-0">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-[#a58b5e]">
                <ShoppingBagIcon className="h-4 w-4" />
                Marketplace order
              </div>

              <h1 className="mt-2 break-all text-2xl font-bold tracking-tight text-[#302b24] sm:text-3xl">
                Order #{order.orderNumber}
              </h1>

              <p className="mt-2 text-sm text-[#999184]">
                Placed on {formatDate(order.createdAt)}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <span
                className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-bold ${getStatusStyle(
                  status
                )}`}
              >
                <StatusIcon status={status} />
                {statusLabel(status)}
              </span>

              <div className="rounded-xl border border-[#eee8dc] bg-[#faf9f6] px-4 py-2.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#a49a8b]">
                  Order total
                </p>
                <p className="mt-0.5 text-lg font-bold tabular-nums text-[#302b24]">
                  {formatCurrency(total, currency)}
                </p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 divide-x divide-[#eee8dc] border-t border-[#eee8dc] sm:grid-cols-3">
            <div className="px-5 py-4 sm:px-7">
              <p className="text-xs text-[#a49a8b]">Order number</p>
              <p className="mt-1 truncate text-sm font-semibold text-[#40392f]">
                {order.orderNumber}
              </p>
            </div>

            <div className="px-5 py-4 sm:px-7">
              <p className="text-xs text-[#a49a8b]">Items</p>
              <p className="mt-1 text-sm font-semibold text-[#40392f]">
                {itemCount} {itemCount === 1 ? "item" : "items"}
              </p>
            </div>

            <div className="col-span-2 border-t border-[#eee8dc] px-5 py-4 sm:col-span-1 sm:border-l-0 sm:border-t-0 sm:px-7">
              <p className="text-xs text-[#a49a8b]">Payment status</p>
              <p className="mt-1 text-sm font-semibold text-[#40392f]">
                {paymentComplete ? "Payment confirmed" : statusLabel(status)}
              </p>
            </div>
          </div>
        </div>

        {/* Shipping status banner */}
        {shipped && (
          <div className="mb-6 overflow-hidden rounded-2xl border border-[#e8dcc4] bg-gradient-to-r from-[#fbf5e9] to-[#fffdf8] p-5 sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-[#efe3cc] text-[#a78342]">
                {delivered ? (
                  <CheckCircleIcon className="h-6 w-6" />
                ) : (
                  <TruckIcon className="h-6 w-6" />
                )}
              </div>

              <div className="min-w-0 flex-1">
                <h2 className="text-base font-bold text-[#393329]">
                  {delivered
                    ? "Your order has been delivered"
                    : "Your order is on its way"}
                </h2>

                <p className="mt-1 text-sm text-[#8f8069]">
                  {delivered
                    ? `Delivery confirmed ${formatDate(order.deliveredAt)}`
                    : `Dispatched ${formatDate(order.fulfilledAt)}`}
                </p>

                {order.trackingNumber && (
                  <p className="mt-2 break-all text-sm text-[#8f8069]">
                    Tracking number:{" "}
                    <span className="font-semibold text-[#a78342]">
                      {order.trackingNumber}
                    </span>
                  </p>
                )}
              </div>

              {courierLink && (
                <a
                  href={courierLink}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl border border-[#d9c49e] bg-white px-4 py-2.5 text-sm font-semibold text-[#98733d] transition hover:bg-[#f8f1e5]"
                >
                  Track parcel
                  <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        )}

        {/* Confirm receipt */}
        {canConfirm && (
          <div className="mb-6 rounded-2xl border border-[#e8dcc4] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#f8f3e9] text-[#a78342]">
                  <ShieldCheckIcon className="h-5 w-5" />
                </div>

                <div>
                  <h2 className="text-sm font-bold text-[#302b24]">
                    Have you received your order?
                  </h2>
                  <p className="mt-1 max-w-xl text-xs leading-5 text-[#928879]">
                    Confirm receipt once your items have arrived. This updates
                    the order status and notifies the supplier.
                  </p>
                </div>
              </div>

              <button
                onClick={handleConfirmReceived}
                disabled={confirming}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-xl bg-[#b18b4d] px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-[#96713b] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {confirming ? (
                  <>
                    <ArrowPathIcon className="h-4 w-4 animate-spin" />
                    Confirming...
                  </>
                ) : (
                  <>
                    <CheckCircleIcon className="h-4 w-4" />
                    Confirm receipt
                  </>
                )}
              </button>
            </div>

            {confirmError && (
              <p className="mt-4 flex items-start gap-2 rounded-xl bg-red-50 p-3 text-xs text-red-700">
                <ExclamationCircleIcon className="h-4 w-4 shrink-0" />
                {confirmError}
              </p>
            )}
          </div>
        )}

        {/* Cancelled / refunded notice */}
        {(status === "CANCELLED" || status === "REFUNDED") && (
          <div className="mb-6 flex items-start gap-3 rounded-2xl border border-red-200 bg-red-50 p-5">
            <XCircleIcon className="h-5 w-5 shrink-0 text-red-600" />
            <div>
              <h2 className="text-sm font-bold text-red-800">
                {status === "CANCELLED" ? "Order cancelled" : "Order refunded"}
              </h2>
              <p className="mt-1 text-xs text-red-700">
                {status === "CANCELLED"
                  ? "This order has been cancelled."
                  : "This order has been marked as refunded."}
              </p>
            </div>
          </div>
        )}

        {/* Main layout */}
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-3">

          {/* Left column */}
          <div className="space-y-6 lg:col-span-2">

            {/* Items */}
            <SectionCard
              title="Order items"
              subtitle={`${itemCount} ${itemCount === 1 ? "item" : "items"} in this order`}
              icon={<ShoppingBagIcon className="h-5 w-5" />}
            >
              {items.length > 0 ? (
                <div className="divide-y divide-[#f0ece4]">
                  {items.map((item, index) => {
                    const image = proxyImageUrl(
                      item.imageUrl || item.thumbnailUrl || fallbackImage
                    );

                    const quantity = Number(item.quantity ?? 1);
                    const unitPrice = Number(item.unitPrice ?? 0);

                    const lineTotal = Number(
                      item.lineTotal ?? unitPrice * quantity
                    );

                    const productName =
                      item.productName ||
                      item.firstItemName ||
                      "Marketplace product";

                    return (
                      <div
                        key={item.productId || index}
                        className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center"
                      >
                        <div className="h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-[#eee8dc] bg-[#faf8f4]">
                          {image ? (
                            <img
                              src={image}
                              alt={productName}
                              className="h-full w-full object-cover"
                              loading="lazy"
                            />
                          ) : (
                            <div className="flex h-full w-full items-center justify-center text-[#c7bca8]">
                              <PhotoIcon className="h-8 w-8" />
                            </div>
                          )}
                        </div>

                        <div className="min-w-0 flex-1">
                          <h3 className="text-sm font-bold text-[#393329]">
                            {productName}
                          </h3>

                          <p className="mt-1 text-xs text-[#9b9182]">
                            {quantity} × {formatCurrency(unitPrice, currency)}
                          </p>

                          {item.productId && (
                            <p className="mt-1 text-[10px] text-[#b0a697]">
                              Product ID: {item.productId}
                            </p>
                          )}
                        </div>

                        <div className="sm:text-right">
                          <p className="text-[10px] font-semibold uppercase tracking-wider text-[#a69b8a] sm:hidden">
                            Item total
                          </p>
                          <p className="text-sm font-bold tabular-nums text-[#393329]">
                            {formatCurrency(lineTotal, currency)}
                          </p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="flex items-center gap-4 rounded-xl bg-[#faf9f6] p-4">
                  <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-[#f0ece4]">
                    {fallbackImage ? (
                      <img
                        src={fallbackImage}
                        alt={order.firstItemName || "Order item"}
                        className="h-full w-full object-cover"
                      />
                    ) : (
                      <div className="flex h-full w-full items-center justify-center text-[#b7aa95]">
                        <PhotoIcon className="h-7 w-7" />
                      </div>
                    )}
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-[#393329]">
                      {order.firstItemName || "Order items"}
                    </p>
                    <p className="mt-1 text-xs text-[#9b9182]">
                      {itemCount || "Item"}{" "}
                      {itemCount === 1 ? "item" : "items"}
                    </p>
                    <p className="mt-1 text-xs text-[#b0a697]">
                      Detailed item information is not available.
                    </p>
                  </div>
                </div>
              )}
            </SectionCard>

            {/* Shipping information */}
            <SectionCard
              title="Delivery information"
              subtitle="Where your order will be delivered"
              icon={<MapPinIcon className="h-5 w-5" />}
            >
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                    Recipient
                  </p>
                  <p className="mt-2 text-sm font-semibold text-[#393329]">
                    {order.shippingName || "Not provided"}
                  </p>
                </div>

                {order.shippingPhone && (
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                      Contact number
                    </p>
                    <p className="mt-2 text-sm font-medium text-[#51493e]">
                      {order.shippingPhone}
                    </p>
                  </div>
                )}

                <div className="sm:col-span-2">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                    Delivery address
                  </p>

                  <div className="mt-2 rounded-xl border border-[#eee8dc] bg-[#faf9f6] p-4">
                    {order.shippingAddress && (
                      <p className="text-sm text-[#51493e]">
                        {order.shippingAddress}
                      </p>
                    )}

                    <p className="text-sm text-[#51493e]">
                      {[order.shippingCity, order.shippingPostalCode]
                        .filter(Boolean)
                        .join(", ") || "Address details unavailable"}
                    </p>

                    {order.shippingCountry && (
                      <p className="text-sm text-[#51493e]">
                        {order.shippingCountry}
                      </p>
                    )}
                  </div>
                </div>

                {order.shippingNotes && (
                  <div className="sm:col-span-2">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                      Delivery notes
                    </p>
                    <p className="mt-2 rounded-xl bg-[#faf9f6] p-3 text-sm italic text-[#82786a]">
                      {order.shippingNotes}
                    </p>
                  </div>
                )}
              </div>
            </SectionCard>

            {/* Tracking information */}
            {order.trackingNumber && (
              <SectionCard
                title="Tracking details"
                subtitle="Shipment reference information"
                icon={<TruckIcon className="h-5 w-5" />}
              >
                <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                      Tracking number
                    </p>
                    <p className="mt-2 break-all font-mono text-sm font-semibold text-[#393329]">
                      {order.trackingNumber}
                    </p>
                  </div>

                  {courierLink && (
                    <a
                      href={courierLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e8dcc4] px-4 py-2.5 text-sm font-semibold text-[#98733d] transition hover:bg-[#faf5eb]"
                    >
                      Track shipment
                      <ArrowTopRightOnSquareIcon className="h-4 w-4" />
                    </a>
                  )}
                </div>
              </SectionCard>
            )}
          </div>

          {/* Right column */}
          <div className="space-y-6">

            {/* Order summary */}
            <SectionCard
              title="Order summary"
              subtitle="Payment breakdown"
              icon={<ClipboardDocumentListIcon className="h-5 w-5" />}
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#928879]">Subtotal</span>
                  <span className="font-semibold tabular-nums text-[#393329]">
                    {formatCurrency(subtotal, currency)}
                  </span>
                </div>

                <div className="flex items-center justify-between gap-3 text-sm">
                  <span className="text-[#928879]">Shipping</span>
                  <span className="font-semibold tabular-nums text-[#393329]">
                    {formatCurrency(shipping, currency)}
                  </span>
                </div>

                <div className="border-t border-dashed border-[#e8e0d3] pt-4">
                  <div className="flex items-center justify-between gap-3">
                    <span className="text-sm font-bold text-[#393329]">
                      Total
                    </span>
                    <span className="text-xl font-bold tabular-nums text-[#a78342]">
                      {formatCurrency(total, currency)}
                    </span>
                  </div>

                  <p className="mt-2 text-right text-[10px] text-[#a69b8a]">
                    {paymentComplete
                      ? "Payment confirmed"
                      : "Payment not yet confirmed"}
                  </p>
                </div>
              </div>
            </SectionCard>

            {/* Timeline */}
            {showTimeline && (
              <SectionCard
                title="Order progress"
                subtitle="Updates to your order"
                icon={<ClockIcon className="h-5 w-5" />}
              >
                <div>
                  <TimelineItem
                    title="Order placed"
                    date={order.createdAt}
                    completed={!!order.createdAt}
                  />

                  <TimelineItem
                    title="Payment confirmed"
                    date={order.paidAt}
                    completed={paymentComplete}
                  />

                  <TimelineItem
                    title="Order shipped"
                    date={order.fulfilledAt}
                    completed={shipped}
                  />

                  <TimelineItem
                    title="Order delivered"
                    date={order.deliveredAt}
                    completed={delivered}
                    last
                  />
                </div>
              </SectionCard>
            )}

            {/* Payment reference */}
            {order.paymentReference && (
              <SectionCard
                title="Payment information"
                subtitle="Transaction reference"
                icon={<CreditCardIcon className="h-5 w-5" />}
              >
                <p className="text-[10px] font-bold uppercase tracking-wider text-[#a69b8a]">
                  Payment reference
                </p>

                <p className="mt-2 break-all rounded-xl bg-[#faf9f6] p-3 font-mono text-xs text-[#62594d]">
                  {order.paymentReference}
                </p>
              </SectionCard>
            )}

            {/* Help card */}
            <div className="rounded-2xl border border-[#e8dcc4] bg-[#f8f3e9] p-5">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white text-[#a78342]">
                <ShieldCheckIcon className="h-5 w-5" />
              </div>

              <h3 className="mt-4 text-sm font-bold text-[#393329]">
                Your order matters
              </h3>

              <p className="mt-2 text-xs leading-5 text-[#8f8069]">
                Keep your order number handy if you need help with this
                purchase.
              </p>

              <Link
                href="/dashboard/marketplace/orders"
                className="mt-4 inline-flex items-center gap-2 text-xs font-bold text-[#98733d] transition hover:text-[#72542b]"
              >
                View all orders
                <ArrowLeftIcon className="h-3.5 w-3.5 rotate-180" />
              </Link>
            </div>
          </div>
        </div>

        {/* Bottom navigation */}
        <div className="mt-8 flex flex-col justify-between gap-3 border-t border-[#eae4d9] pt-6 sm:flex-row sm:items-center">
          <p className="text-xs text-[#a49a8b]">
            Order #{order.orderNumber}
          </p>

          <Link
            href="/dashboard/marketplace/orders"
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-[#e6dfd3] bg-white px-5 py-3 text-sm font-semibold text-[#665c4e] transition hover:border-[#c8a66b] hover:text-[#a78342]"
          >
            <ArrowLeftIcon className="h-4 w-4" />
            Return to orders
          </Link>
        </div>
      </div>
    </div>
  );
}
