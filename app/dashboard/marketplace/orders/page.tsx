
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
  ShoppingBagIcon,
  ShieldCheckIcon,
  ArrowTopRightOnSquareIcon,
  ExclamationCircleIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Image URL normaliser                                                */
/* ------------------------------------------------------------------ */

const proxyImageUrl = (url: string | null | undefined): string => {
  if (!url) return "";
  if (url.startsWith("/api/uploads/")) return url;
  if (url.startsWith("blob:")) return url;
  if (url.startsWith("data:")) return url;

  const suppliersIdx = url.indexOf("/images/suppliers/");
  if (suppliersIdx !== -1) {
    const rest = url.substring(suppliersIdx + "/images/suppliers/".length);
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

  if (url.startsWith("http://") || url.startsWith("https://")) return url;

  return url;
};

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface OrderItem {
  productId: string;
  productName: string;
  imageUrl?: string;
  unitPrice: number;
  quantity: number;
  lineTotal: number;
}

interface OrderDetail {
  id: number;
  orderNumber: string;
  status: string;
  subtotal: number;
  shipping: number;
  total: number;
  currency: string;
  createdAt: string;
  paidAt: string | null;
  fulfilledAt: string | null;
  deliveredAt?: string | null;
  paymentReference: string | null;
  shippingName: string;
  shippingAddress: string;
  shippingCity: string;
  shippingPostalCode: string;
  shippingCountry: string;
  shippingNotes?: string;
  items: OrderItem[];
  trackingNumber?: string | null;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number, currency = "GBP") =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency,
  }).format(amount);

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

/* ------------------------------------------------------------------ */
/* Courier link helper                                                 */
/* ------------------------------------------------------------------ */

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

/* ------------------------------------------------------------------ */
/* Status helpers                                                      */
/* ------------------------------------------------------------------ */

function statusLabel(status: string): string {
  switch (status?.toUpperCase()) {
    case "PENDING_PAYMENT":
      return "Awaiting payment";
    case "PAID":
      return "Paid";
    case "FULFILLED":
      return "Shipped";
    case "DELIVERED":
      return "Delivered";
    case "CANCELLED":
      return "Cancelled";
    case "REFUNDED":
      return "Refunded";
    default:
      return status ?? "—";
  }
}

function statusBadge(status: string): string {
  switch (status?.toUpperCase()) {
    case "DELIVERED":
      return "bg-[#edf5ed] text-[#52785a] border-[#d8e8d9]";
    case "FULFILLED":
      return "bg-[#edf2f6] text-[#5b7185] border-[#dce5ed]";
    case "PAID":
      return "bg-[#edf5ed] text-[#52785a] border-[#d8e8d9]";
    case "PENDING_PAYMENT":
      return "bg-[#fbf2df] text-[#98743a] border-[#efdfbd]";
    case "CANCELLED":
    case "REFUNDED":
      return "bg-[#f9eeee] text-[#a45f5f] border-[#efdada]";
    default:
      return "bg-[#f4f0e9] text-[#82776a] border-[#e9e1d6]";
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
      return <CheckCircleIcon className={className} />;
    case "PENDING_PAYMENT":
      return <ClockIcon className={className} />;
    case "CANCELLED":
    case "REFUNDED":
      return <XCircleIcon className={className} />;
    default:
      return <ClockIcon className={className} />;
  }
}

/* ------------------------------------------------------------------ */
/* Reusable section heading                                            */
/* ------------------------------------------------------------------ */

function SectionHeading({
  icon: Icon,
  title,
  description,
}: {
  icon: React.ElementType;
  title: string;
  description?: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-5">
      <div className="w-10 h-10 rounded-xl bg-[#f8f1e7] border border-[#eee3d4] flex items-center justify-center shrink-0">
        <Icon className="w-5 h-5 text-[#a47c43]" />
      </div>

      <div>
        <h2 className="text-sm font-bold text-[#44372e]">{title}</h2>
        {description && (
          <p className="text-xs text-[#9a8c7d] mt-0.5">{description}</p>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Loading state                                                       */
/* ------------------------------------------------------------------ */

function OrderLoading() {
  return (
    <div className="max-w-6xl mx-auto animate-pulse space-y-6">
      <div className="h-4 w-24 bg-[#eee7dd] rounded" />

      <div className="rounded-2xl bg-white border border-[#eee6dc] p-6">
        <div className="h-6 w-48 bg-[#eee7dd] rounded mb-3" />
        <div className="h-4 w-64 bg-[#f3eee7] rounded" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 space-y-5">
          <div className="h-64 bg-white border border-[#eee6dc] rounded-2xl" />
          <div className="h-48 bg-white border border-[#eee6dc] rounded-2xl" />
        </div>

        <div className="space-y-5">
          <div className="h-48 bg-white border border-[#eee6dc] rounded-2xl" />
          <div className="h-64 bg-white border border-[#eee6dc] rounded-2xl" />
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function OrderDetailPage() {
  const params = useParams();
  const orderNumber = params?.orderNumber as string;

  const [order, setOrder] = useState<OrderDetail | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [confirming, setConfirming] = useState(false);
  const [confirmError, setConfirmError] = useState<string | null>(null);

  useEffect(() => {
    if (!orderNumber) return;

    let cancelled = false;

    (async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          throw new Error("Your session has expired. Please sign in again.");
        }

        const response = await fetch(
          `/api/auth/marketplace/orders/${encodeURIComponent(orderNumber)}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        if (!response.ok) {
          const data = await response.json().catch(() => ({}));
          throw new Error(data.error || data.message || "Order not found");
        }

        const data = await response.json();

        if (!cancelled) {
          setOrder(data);
        }
      } catch (err: unknown) {
        if (!cancelled) {
          setError(
            err instanceof Error ? err.message : "Could not load this order"
          );
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [orderNumber]);

  /* ---------- Confirm receipt ---------- */

  const handleConfirmReceived = async () => {
    if (!order || confirming) return;

    setConfirming(true);
    setConfirmError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Your session has expired. Please sign in again.");
      }

      const response = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}/confirm-received`,
        {
          method: "PATCH",
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        }
      );

      if (!response.ok) {
        const data = await response.json().catch(() => ({}));
        throw new Error(
          data.error || `Failed to confirm receipt (${response.status})`
        );
      }

      const refreshed = await fetch(
        `/api/auth/marketplace/orders/${encodeURIComponent(
          order.orderNumber
        )}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          cache: "no-store",
        }
      );

      if (!refreshed.ok) {
        throw new Error(
          "Receipt was confirmed, but the updated order could not be loaded. Refresh the page."
        );
      }

      setOrder(await refreshed.json());
    } catch (err: unknown) {
      setConfirmError(
        err instanceof Error ? err.message : "Could not confirm receipt"
      );
    } finally {
      setConfirming(false);
    }
  };

  /* ---------- Loading ---------- */

  if (loading) {
    return <OrderLoading />;
  }

  /* ---------- Error ---------- */

  if (error || !order) {
    return (
      <div className="max-w-2xl mx-auto py-20 px-4">
        <div className="bg-white border border-[#eee3d8] rounded-2xl p-8 text-center shadow-sm">
          <div className="w-14 h-14 rounded-2xl bg-[#fbefeb] flex items-center justify-center mx-auto mb-4">
            <ExclamationCircleIcon className="w-7 h-7 text-[#b66e60]" />
          </div>

          <h2 className="text-lg font-bold text-[#44372e]">
            Unable to load order
          </h2>

          <p className="text-sm text-[#948679] mt-2">
            {error ?? "The requested order could not be found."}
          </p>

          <Link
            href="/dashboard/marketplace/orders"
            className="inline-flex items-center justify-center gap-2 mt-6 px-5 py-2.5 rounded-xl bg-[#a47c43] text-white text-sm font-semibold hover:bg-[#8e6938] transition-colors"
          >
            <ArrowLeftIcon className="w-4 h-4" />
            Back to orders
          </Link>
        </div>
      </div>
    );
  }

  const shipped = !!order.fulfilledAt;

  const delivered =
    order.status?.toUpperCase() === "DELIVERED" || !!order.deliveredAt;

  const courierLink = trackingUrl(order.trackingNumber);

  const canConfirm =
    !delivered && order.status?.toUpperCase() === "FULFILLED";

  const isCancelled =
    order.status?.toUpperCase() === "CANCELLED" ||
    order.status?.toUpperCase() === "REFUNDED";

  return (
    <div className="max-w-6xl mx-auto pb-10">
      {/* Back navigation */}

      <Link
        href="/dashboard/marketplace/orders"
        className="inline-flex items-center gap-2 text-sm text-[#938476] hover:text-[#a47c43] transition-colors mb-5"
      >
        <ArrowLeftIcon className="w-4 h-4" />
        All orders
      </Link>

      {/* Header */}

      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-7">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="text-[11px] uppercase tracking-[0.16em] font-bold text-[#ad8955]">
              Marketplace order
            </span>
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#44372e]">
            Order #{order.orderNumber}
          </h1>

          <p className="text-sm text-[#9a8c7d] mt-2">
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <span
          className={`inline-flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold border self-start sm:self-center ${statusBadge(
            order.status
          )}`}
        >
          <StatusIcon status={order.status} />
          {statusLabel(order.status)}
        </span>
      </div>

      {/* Delivery status banner */}

      {shipped && (
        <div
          className={`mb-6 rounded-2xl border p-5 sm:p-6 ${
            delivered
              ? "bg-[#f0f6ef] border-[#dce9d9]"
              : "bg-[#f0f4f7] border-[#dce5ec]"
          }`}
        >
          <div className="flex flex-col sm:flex-row sm:items-start gap-4">
            <div
              className={`w-12 h-12 rounded-2xl flex items-center justify-center shrink-0 ${
                delivered
                  ? "bg-white border border-[#dce9d9]"
                  : "bg-white border border-[#dce5ec]"
              }`}
            >
              {delivered ? (
                <CheckCircleIcon  className="w-6 h-6 text-[#648469]" />
              ) : (
                <TruckIcon className="w-6 h-6 text-[#71899b]" />
              )}
            </div>

            <div className="flex-1 min-w-0">
              <h2 className="text-base font-bold text-[#44372e]">
                {delivered
                  ? "Your order has been delivered"
                  : "Your order is on its way"}
              </h2>

              <p className="text-sm text-[#82796e] mt-1">
                {delivered
                  ? "This order has been marked as received."
                  : "The supplier has dispatched your order."}
              </p>

              <div className="flex flex-wrap gap-x-5 gap-y-2 mt-3 text-xs text-[#82796e]">
                <span>
                  Dispatched:{" "}
                  <strong className="font-semibold text-[#55483c]">
                    {formatDate(order.fulfilledAt)}
                  </strong>
                </span>

                {delivered && (
                  <span>
                    Received:{" "}
                    <strong className="font-semibold text-[#55483c]">
                      {formatDate(order.deliveredAt)}
                    </strong>
                  </span>
                )}
              </div>

              {order.trackingNumber && (
                <div className="mt-4 flex flex-wrap items-center gap-2">
                  <span className="text-xs text-[#82796e]">
                    Tracking number:
                  </span>

                  {courierLink ? (
                    <a
                      href={courierLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-sm font-bold text-[#8b6b3e] hover:text-[#6e512c] transition-colors"
                    >
                      {order.trackingNumber}
                      <ArrowTopRightOnSquareIcon className="w-3.5 h-3.5" />
                    </a>
                  ) : (
                    <span className="text-sm font-bold text-[#8b6b3e] break-all">
                      {order.trackingNumber}
                    </span>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Confirm receipt */}

      {canConfirm && (
        <div className="mb-6 bg-white rounded-2xl border border-[#e9dfd2] p-5 sm:p-6 shadow-sm">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-5">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-[#f8f1e7] border border-[#eee3d4] flex items-center justify-center shrink-0">
                <ShieldCheckIcon className="w-5 h-5 text-[#a47c43]" />
              </div>

              <div>
                <h2 className="text-sm font-bold text-[#44372e]">
                  Have you received your order?
                </h2>

                <p className="text-xs text-[#958779] mt-1 max-w-lg leading-relaxed">
                  Once your items have arrived safely, confirm receipt to let
                  the supplier know your order has been delivered.
                </p>
              </div>
            </div>

            <button
              onClick={handleConfirmReceived}
              disabled={confirming}
              className="w-full sm:w-auto shrink-0 inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#a47c43] text-white text-sm font-semibold hover:bg-[#8d6938] transition-all disabled:opacity-60 disabled:cursor-not-allowed"
            >
              {confirming ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                  Confirming...
                </>
              ) : (
                <>
                  <CheckCircleIcon className="w-4 h-4" />
                  Confirm receipt
                </>
              )}
            </button>
          </div>

          {confirmError && (
            <div className="mt-4 flex items-start gap-2 rounded-xl bg-[#fbefeb] border border-[#efd9d2] px-4 py-3">
              <ExclamationCircleIcon className="w-4 h-4 text-[#ad6558] shrink-0 mt-0.5" />
              <p className="text-xs text-[#a45f55]">{confirmError}</p>
            </div>
          )}
        </div>
      )}

      {/* Cancelled / refunded information */}

      {isCancelled && (
        <div className="mb-6 rounded-2xl bg-[#f9eeee] border border-[#efdada] p-5">
          <div className="flex items-start gap-3">
            <XCircleIcon className="w-5 h-5 text-[#a45f5f] shrink-0" />
            <div>
              <h2 className="text-sm font-bold text-[#8f5555]">
                {order.status.toUpperCase() === "REFUNDED"
                  ? "This order has been refunded"
                  : "This order has been cancelled"}
              </h2>
              <p className="text-xs text-[#a47777] mt-1">
                {order.status.toUpperCase() === "REFUNDED"
                  ? "The order has been marked as refunded."
                  : "This order is no longer being processed."}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Main content */}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Left column */}

        <div className="lg:col-span-2 space-y-5">
          {/* Items */}

          <section className="bg-white rounded-2xl border border-[#eee6dc] shadow-sm p-5 sm:p-6">
            <SectionHeading
              icon={ShoppingBagIcon}
              title="Order items"
              description={`${order.items.length} ${
                order.items.length === 1 ? "product" : "products"
              } in this order`}
            />

            <div className="divide-y divide-[#f1ece5]">
              {order.items.map((item, index) => {
                const src = proxyImageUrl(item.imageUrl);

                return (
                  <div
                    key={item.productId || index}
                    className="py-4 first:pt-0 last:pb-0 flex items-center gap-3 sm:gap-4"
                  >
                    <div className="w-[68px] h-[68px] rounded-xl bg-[#f8f5f0] border border-[#eee8df] overflow-hidden shrink-0">
                      {src ? (
                        <img
                          src={src}
                          alt={item.productName}
                          className="w-full h-full object-cover"
                          loading="lazy"
                          onError={(event) => {
                            event.currentTarget.style.display = "none";
                          }}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center">
                          <PhotoIcon className="w-6 h-6 text-[#c7b9a7]" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <h3 className="text-sm font-semibold text-[#493d33] truncate">
                        {item.productName}
                      </h3>

                      <p className="text-xs text-[#9b8d7e] mt-1">
                        {item.quantity} ×{" "}
                        {formatCurrency(item.unitPrice, order.currency)}
                      </p>
                    </div>

                    <div className="text-right shrink-0">
                      <p className="text-sm font-bold text-[#493d33] tabular-nums">
                        {formatCurrency(item.lineTotal, order.currency)}
                      </p>
                      <p className="text-[10px] text-[#aa9d90] mt-1">
                        Line total
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Shipping address */}

          <section className="bg-white rounded-2xl border border-[#eee6dc] shadow-sm p-5 sm:p-6">
            <SectionHeading
              icon={MapPinIcon}
              title="Delivery address"
              description="The shipping destination for this order"
            />

            <div className="rounded-xl bg-[#faf8f4] border border-[#f0e9df] p-4">
              <p className="text-sm font-bold text-[#493d33]">
                {order.shippingName}
              </p>

              <div className="text-sm text-[#83786c] mt-2 space-y-1">
                <p>{order.shippingAddress}</p>
                <p>
                  {order.shippingCity}
                  {order.shippingPostalCode
                    ? `, ${order.shippingPostalCode}`
                    : ""}
                </p>
                <p>{order.shippingCountry}</p>
              </div>
            </div>

            {order.shippingNotes && (
              <div className="mt-4">
                <p className="text-[11px] uppercase tracking-wider font-bold text-[#a18f7c] mb-1.5">
                  Delivery instructions
                </p>
                <p className="text-sm text-[#817467] italic leading-relaxed">
                  {order.shippingNotes}
                </p>
              </div>
            )}
          </section>
        </div>

        {/* Right column */}

        <div className="space-y-5">
          {/* Order summary */}

          <section className="bg-white rounded-2xl border border-[#eee6dc] shadow-sm p-5 sm:p-6">
            <SectionHeading
              icon={CreditCardIcon}
              title="Order summary"
            />

            <div className="space-y-3 text-sm">
              <div className="flex justify-between gap-3">
                <span className="text-[#948779]">Subtotal</span>
                <span className="font-medium text-[#55483d] tabular-nums">
                  {formatCurrency(order.subtotal, order.currency)}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-[#948779]">Shipping</span>
                <span className="font-medium text-[#55483d] tabular-nums">
                  {formatCurrency(order.shipping, order.currency)}
                </span>
              </div>

              <div className="border-t border-dashed border-[#e9e0d5] pt-4 mt-4">
                <div className="flex justify-between items-center gap-3">
                  <span className="font-bold text-[#493d33]">Total</span>
                  <span className="text-xl font-bold text-[#a47c43] tabular-nums">
                    {formatCurrency(order.total, order.currency)}
                  </span>
                </div>
              </div>
            </div>
          </section>

          {/* Timeline */}

          <section className="bg-white rounded-2xl border border-[#eee6dc] shadow-sm p-5 sm:p-6">
            <SectionHeading
              icon={ClockIcon}
              title="Order timeline"
              description="Order progress and updates"
            />

            <div className="relative ml-1.5">
              <div className="absolute left-[5px] top-2 bottom-3 w-px bg-[#eae2d8]" />

              <div className="space-y-5">
                {/* Placed */}

                <div className="relative flex items-start gap-3">
                  <div className="w-[11px] h-[11px] rounded-full bg-[#a47c43] border-2 border-white ring-2 ring-[#eadbc4] shrink-0 mt-1 z-10" />

                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#55483d]">
                      Order placed
                    </p>
                    <p className="text-[11px] text-[#a19486] mt-1">
                      {formatDate(order.createdAt)}
                    </p>
                  </div>
                </div>

                {/* Paid */}

                {order.paidAt && (
                  <div className="relative flex items-start gap-3">
                    <div className="w-[11px] h-[11px] rounded-full bg-[#779477] border-2 border-white ring-2 ring-[#dce9dc] shrink-0 mt-1 z-10" />

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#55483d]">
                        Payment confirmed
                      </p>
                      <p className="text-[11px] text-[#a19486] mt-1">
                        {formatDate(order.paidAt)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Shipped */}

                {order.fulfilledAt && (
                  <div className="relative flex items-start gap-3">
                    <div className="w-[11px] h-[11px] rounded-full bg-[#8196a5] border-2 border-white ring-2 ring-[#dce5eb] shrink-0 mt-1 z-10" />

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#55483d]">
                        Order dispatched
                      </p>
                      <p className="text-[11px] text-[#a19486] mt-1">
                        {formatDate(order.fulfilledAt)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Delivered */}

                {delivered && (
                  <div className="relative flex items-start gap-3">
                    <div className="w-[11px] h-[11px] rounded-full bg-[#779477] border-2 border-white ring-2 ring-[#dce9dc] shrink-0 mt-1 z-10" />

                    <div className="min-w-0">
                      <p className="text-xs font-bold text-[#55483d]">
                        Order delivered
                      </p>
                      <p className="text-[11px] text-[#a19486] mt-1">
                        {formatDate(order.deliveredAt)}
                      </p>
                    </div>
                  </div>
                )}

                {/* Pending next step */}

                {!delivered && !isCancelled && (
                  <div className="relative flex items-start gap-3">
                    <div className="w-[11px] h-[11px] rounded-full bg-[#e8e0d5] border-2 border-white ring-2 ring-[#f0ebe4] shrink-0 mt-1 z-10" />

                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#a19486]">
                        {shipped
                          ? "Awaiting delivery confirmation"
                          : order.paidAt
                            ? "Awaiting dispatch"
                            : "Awaiting payment"}
                      </p>
                      <p className="text-[11px] text-[#b3a89b] mt-1">
                        Pending
                      </p>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>

          {/* Payment reference */}

          {order.paymentReference && (
            <section className="bg-white rounded-2xl border border-[#eee6dc] shadow-sm p-5">
              <div className="flex items-center gap-2 mb-3">
                <CreditCardIcon className="w-4 h-4 text-[#a47c43]" />
                <h2 className="text-sm font-bold text-[#493d33]">
                  Payment reference
                </h2>
              </div>

              <div className="rounded-xl bg-[#faf8f4] border border-[#f0e9df] p-3">
                <p className="text-xs text-[#8c7e70] break-all font-mono leading-relaxed">
                  {order.paymentReference}
                </p>
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
