
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

import {
  ShoppingBagIcon,
  CurrencyPoundIcon,
  ClockIcon,
  CheckCircleIcon,
  TruckIcon,
  MagnifyingGlassIcon,
  AdjustmentsHorizontalIcon,
  ArrowPathIcon,
  ChevronDownIcon,
  ChevronUpIcon,
  CalendarIcon,
  UserIcon,
  EyeIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  ArrowRightIcon,
  ClipboardDocumentListIcon,
} from "@heroicons/react/24/outline";

/* -------------------------------------------------------------------------- */
/* Types                                                                      */
/* -------------------------------------------------------------------------- */

interface OrderItem {
  id?: string | number;
  productName?: string;
  name?: string;
  quantity?: number;
  unitPrice?: number;
  price?: number;
  totalPrice?: number;
  subtotal?: number;
  imageUrl?: string;
  productImage?: string;
}

interface MarketplaceOrder {
  id?: string | number;
  orderNumber: string;
  status: string;
  paymentStatus?: string;
  paymentReference?: string;

  customerName?: string;
  customerEmail?: string;
  customer?: {
    firstName?: string;
    lastName?: string;
    name?: string;
    email?: string;
  };

  // Fields returned by the marketplace orders API
  shippingName?: string;
  shippingPhone?: string;
  shippingCity?: string;
  shippingCountry?: string;
  supplierId?: string;
  buyerType?: string;
  itemCount?: number;
  firstItemName?: string;
  thumbnailUrl?: string;

  items?: OrderItem[];

  totalAmount?: number;
  total?: number;
  subtotal?: number;
  shippingFee?: number;
  currency?: string;

  createdAt?: string;
  updatedAt?: string;
  paidAt?: string | null;
  fulfilledAt?: string | null;
  deliveredAt?: string | null;
}

type FilterStatus =
  | "all"
  | "PENDING_PAYMENT"
  | "PAID"
  | "FULFILLED"
  | "DELIVERED"
  | "CANCELLED"
  | "REFUNDED";

type SortBy = "newest" | "oldest" | "amount-high" | "amount-low";

type OrderTheme = {
  background: string;
  border: string;
  text: string;
  muted: string;
  panel: string;
  panelBorder: string;
  icon: string;
  divider: string;
};

/* -------------------------------------------------------------------------- */
/* Order card themes                                                          */
/* -------------------------------------------------------------------------- */

const ORDER_CARD_THEMES: OrderTheme[] = [
  {
    background: "bg-[#F8E4D3]",
    border: "border-[#EFC9AE]",
    text: "text-[#684936]",
    muted: "text-[#92715C]",
    panel: "bg-[#FFF8F3]",
    panelBorder: "border-[#F0D9C9]",
    icon: "bg-[#F9E7DA] text-[#A66A4E]",
    divider: "border-[#EBCDB9]",
  },
  {
    background: "bg-[#E8EBDD]",
    border: "border-[#CFD9C5]",
    text: "text-[#45533D]",
    muted: "text-[#78846E]",
    panel: "bg-[#FAFCF8]",
    panelBorder: "border-[#D8E0D1]",
    icon: "bg-[#E7EFE2] text-[#627B57]",
    divider: "border-[#D2DCCB]",
  },
  {
    background: "bg-[#F6E7C5]",
    border: "border-[#E9D5A8]",
    text: "text-[#66502E]",
    muted: "text-[#917B56]",
    panel: "bg-[#FFFCF4]",
    panelBorder: "border-[#EEDDBA]",
    icon: "bg-[#F8EDDA] text-[#9A742F]",
    divider: "border-[#EBD9B5]",
  },
  {
    background: "bg-[#E5E9E9]",
    border: "border-[#C9D4D5]",
    text: "text-[#43585C]",
    muted: "text-[#74878A]",
    panel: "bg-[#FAFCFC]",
    panelBorder: "border-[#D5DEDF]",
    icon: "bg-[#E9EFEF] text-[#607A7E]",
    divider: "border-[#D1DCDD]",
  },
];

/* -------------------------------------------------------------------------- */
/* Styling                                                                    */
/* -------------------------------------------------------------------------- */

const selectClass =
  "w-full rounded-xl border border-[#E6DDCA] bg-[#FFFEFB] px-4 py-3 text-sm text-[#302719] outline-none transition focus:border-[#B88A4A] focus:ring-2 focus:ring-[#B88A4A]/15";

const secondaryButton =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-white px-4 py-2.5 text-sm font-medium text-[#62543E] transition hover:bg-[#FDF8EF]";

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

function getCustomerName(order: MarketplaceOrder): string {
  if (order.customerName?.trim()) return order.customerName;

  if (order.shippingName?.trim()) return order.shippingName;

  if (order.customer?.name?.trim()) return order.customer.name;

  const fullName = [
    order.customer?.firstName,
    order.customer?.lastName,
  ]
    .filter(Boolean)
    .join(" ");

  return fullName || "Customer";
}

function getCustomerEmail(order: MarketplaceOrder): string {
  return order.customerEmail || order.customer?.email || "";
}

function getOrderTotal(order: MarketplaceOrder): number {
  return Number(
    order.totalAmount ??
      order.total ??
      order.subtotal ??
      0
  );
}

function getItemCount(order: MarketplaceOrder): number {
  // The list endpoint returns itemCount even when it does not return items[].
  if (typeof order.itemCount === "number") {
    return order.itemCount;
  }

  return (order.items || []).reduce(
    (total, item) => total + Number(item.quantity || 1),
    0
  );
}

function getStatusDetails(status?: string) {
  switch ((status || "").toUpperCase()) {
    case "PENDING_PAYMENT":
      return {
        label: "Awaiting payment",
        className: "border-[#E9D5A8] bg-[#FBF2DF] text-[#80612C]",
        dot: "bg-[#D9B36D]",
      };

    case "PAID":
      return {
        label: "Paid",
        className: "border-[#CFD9C5] bg-[#EEF4EC] text-[#54765B]",
        dot: "bg-[#79A17A]",
      };

    case "FULFILLED":
      return {
        label: "Fulfilled",
        className: "border-[#C9D4D5] bg-[#EEF2F2] text-[#52676B]",
        dot: "bg-[#93A9AD]",
      };

    case "DELIVERED":
      return {
        label: "Delivered",
        className: "border-[#CFD9C5] bg-[#EEF4EC] text-[#54765B]",
        dot: "bg-[#6E966F]",
      };

    case "CANCELLED":
      return {
        label: "Cancelled",
        className: "border-[#F0DCD5] bg-[#FAF0EC] text-[#A24D42]",
        dot: "bg-[#C87568]",
      };

    case "REFUNDED":
      return {
        label: "Refunded",
        className: "border-[#E6DDCA] bg-[#F3F0E9] text-[#81745F]",
        dot: "bg-[#A99D88]",
      };

    default:
      return {
        label: status || "Unknown",
        className: "border-[#E6DDCA] bg-[#F3F0E9] text-[#81745F]",
        dot: "bg-[#A99D88]",
      };
  }
}

function formatCurrency(
  amount: number,
  currency = "GBP"
): string {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: currency || "GBP",
    }).format(amount);
  } catch {
    return `£${amount.toFixed(2)}`;
  }
}

function formatDate(dateString?: string): string {
  if (!dateString) return "Date unavailable";

  const date = new Date(dateString);

  if (Number.isNaN(date.getTime())) return "Date unavailable";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function getItemName(item: OrderItem): string {
  return item.productName || item.name || "Marketplace product";
}

/* -------------------------------------------------------------------------- */
/* Page                                                                       */
/* -------------------------------------------------------------------------- */

export default function MarketplaceOrdersPage() {
  const router = useRouter();

  const [orders, setOrders] = useState<MarketplaceOrder[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [filterStatus, setFilterStatus] = useState<FilterStatus>("all");
  const [sortBy, setSortBy] = useState<SortBy>("newest");

  const [showFilters, setShowFilters] = useState(false);

  /* ------------------------------------------------------------------------ */
  /* Fetch orders                                                             */
  /* ------------------------------------------------------------------------ */

  const fetchOrders = useCallback(async (showRefresh = false) => {
    if (showRefresh) {
      setRefreshing(true);
    } else {
      setLoading(true);
    }

    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/login");
        return;
      }

      const response = await fetch("/api/auth/marketplace/orders", {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
          Accept: "application/json",
        },
        cache: "no-store",
      });

      const contentType = response.headers.get("content-type");

      if (!contentType?.includes("application/json")) {
        throw new Error(
          "The server returned an unexpected response while loading orders."
        );
      }

      const responseData = await response.json();

      if (!response.ok) {
        throw new Error(
          responseData.message || "Failed to load marketplace orders."
        );
      }

      /*
       * The backend's paginated response uses:
       *
       * {
       *   totalElements: 1,
       *   totalPages: 1,
       *   page: 0,
       *   size: 20,
       *   content: [...]
       * }
       *
       * Therefore, content must be checked before other response formats.
       */

      let list: MarketplaceOrder[] = [];

      if (Array.isArray(responseData)) {
        list = responseData;
      } else if (Array.isArray(responseData.content)) {
        list = responseData.content;
      } else if (Array.isArray(responseData.data?.content)) {
        list = responseData.data.content;
      } else if (Array.isArray(responseData.data)) {
        list = responseData.data;
      } else if (Array.isArray(responseData.orders)) {
        list = responseData.orders;
      }

      setOrders(list);
    } catch (err) {
      console.error("Error fetching marketplace orders:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load marketplace orders."
      );
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, [router]);

  useEffect(() => {
    const pending = window.setTimeout(fetchOrders, 0);
    return () => window.clearTimeout(pending);
  }, [fetchOrders]);

  /* ------------------------------------------------------------------------ */
  /* Session expiry                                                           */
  /* ------------------------------------------------------------------------ */

  useEffect(() => {
    const handler = () => {
      setError(null);
      setSuccessMessage(null);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  /* ------------------------------------------------------------------------ */
  /* Filtering and sorting                                                    */
  /* ------------------------------------------------------------------------ */

  const filteredOrders = useMemo(() => {
    let result = [...orders];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase().trim();

      result = result.filter((order) => {
        const customerName = getCustomerName(order).toLowerCase();
        const email = getCustomerEmail(order).toLowerCase();
        const orderNumber = (order.orderNumber || "").toLowerCase();

        const itemNames = [
          ...(order.items || []).map(getItemName),
          order.firstItemName || "",
        ]
          .join(" ")
          .toLowerCase();

        return (
          orderNumber.includes(term) ||
          customerName.includes(term) ||
          email.includes(term) ||
          itemNames.includes(term)
        );
      });
    }

    if (filterStatus !== "all") {
      result = result.filter(
        (order) =>
          (order.status || "").toUpperCase() === filterStatus
      );
    }

    result.sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt || 0).getTime() -
            new Date(b.createdAt || 0).getTime()
          );

        case "amount-high":
          return getOrderTotal(b) - getOrderTotal(a);

        case "amount-low":
          return getOrderTotal(a) - getOrderTotal(b);

        case "newest":
        default:
          return (
            new Date(b.createdAt || 0).getTime() -
            new Date(a.createdAt || 0).getTime()
          );
      }
    });

    return result;
  }, [orders, searchTerm, filterStatus, sortBy]);

  /* ------------------------------------------------------------------------ */
  /* Statistics                                                               */
  /* ------------------------------------------------------------------------ */

  const totalOrders = orders.length;

  const pendingOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "PENDING_PAYMENT"
  ).length;

  const paidOrders = orders.filter((order) =>
    ["PAID", "FULFILLED"].includes(order.status?.toUpperCase() || "")
  ).length;

  const deliveredOrders = orders.filter(
    (order) => order.status?.toUpperCase() === "DELIVERED"
  ).length;

  const totalRevenue = orders
    .filter((order) =>
      ["PAID", "FULFILLED", "DELIVERED"].includes(
        order.status?.toUpperCase() || ""
      )
    )
    .reduce((sum, order) => sum + getOrderTotal(order), 0);

  /* ------------------------------------------------------------------------ */
  /* Reset filters                                                            */
  /* ------------------------------------------------------------------------ */

  const resetFilters = () => {
    setSearchTerm("");
    setFilterStatus("all");
    setSortBy("newest");
  };

  /* ------------------------------------------------------------------------ */
  /* Loading                                                                  */
  /* ------------------------------------------------------------------------ */

  if (loading) {
    return (
      <div className="flex min-h-[420px] items-center justify-center">
        <div className="text-center">
          <div className="mx-auto h-11 w-11 animate-spin rounded-full border-[3px] border-[#E9DFC9] border-t-[#9A6426]" />

          <p className="mt-4 text-sm font-medium text-[#81745F]">
            Loading marketplace orders...
          </p>
        </div>
      </div>
    );
  }

  /* ------------------------------------------------------------------------ */
  /* Main page                                                                */
  /* ------------------------------------------------------------------------ */

  return (
    <div className="space-y-6 pb-8">
      {/* Page heading */}

      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="mb-1 flex items-center gap-2">
            <span className="h-1.5 w-1.5 rounded-full bg-[#B88A4A]" />

            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-[#9A6426]">
              Marketplace management
            </p>
          </div>

          <h1 className="text-2xl font-bold tracking-tight text-[#302719] md:text-3xl">
            Orders
          </h1>

          <p className="mt-1.5 max-w-xl text-sm text-[#81745F]">
            Manage customer purchases, monitor payments and keep track of
            marketplace deliveries.
          </p>
        </div>

        <button
          onClick={() => fetchOrders(true)}
          disabled={refreshing}
          className={secondaryButton}
        >
          <ArrowPathIcon
            className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`}
          />
          {refreshing ? "Refreshing..." : "Refresh orders"}
        </button>
      </div>

      {/* Success message */}

      {successMessage && (
        <div className="flex items-center gap-3 rounded-xl border border-[#DCE8D8] bg-[#F0F5ED] px-4 py-3">
          <CheckCircleIcon className="h-5 w-5 shrink-0 text-[#54765B]" />

          <p className="text-sm font-medium text-[#49664F]">
            {successMessage}
          </p>

          <button
            onClick={() => setSuccessMessage(null)}
            className="ml-auto rounded-lg p-1 text-[#54765B] hover:bg-[#E2ECDD]"
            aria-label="Dismiss success message"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Error message */}

      {error && (
        <div className="flex items-start gap-3 rounded-xl border border-[#F0DCD5] bg-[#FAF0EC] px-4 py-3">
          <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0 text-[#A24D42]" />

          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-[#93483E]">
              Unable to load orders
            </p>

            <p className="mt-1 text-xs leading-5 text-[#A16B61]">
              {error}
            </p>
          </div>

          <button
            onClick={() => setError(null)}
            className="rounded-lg p-1 text-[#A24D42] hover:bg-[#F5E2DC]"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* Overview statistics */}

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <StatCard
          label="Total orders"
          value={totalOrders.toString()}
          icon={ShoppingBagIcon}
          description="Orders returned by the API"
          tone="gold"
        />

        <StatCard
          label="Awaiting payment"
          value={pendingOrders.toString()}
          icon={ClockIcon}
          description="Payment not completed"
          tone="peach"
        />

        <StatCard
          label="Processing"
          value={paidOrders.toString()}
          icon={TruckIcon}
          description="Paid or being fulfilled"
          tone="neutral"
        />

        <StatCard
          label="Delivered"
          value={deliveredOrders.toString()}
          icon={CheckCircleIcon}
          description="Successfully delivered"
          tone="sage"
        />
      </div>

      {/* Revenue overview */}

      <div className="overflow-hidden rounded-2xl border border-[#E9D5A8] bg-[#F6E7C5] p-5 shadow-[0_2px_12px_rgba(72,54,25,0.035)]">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-bold uppercase tracking-[0.13em] text-[#917B56]">
              Completed order value
            </p>

            <p className="mt-2 text-2xl font-bold tracking-tight text-[#66502E] sm:text-3xl">
              {formatCurrency(totalRevenue)}
            </p>

            <p className="mt-1 text-xs text-[#917B56]">
              Based on paid, fulfilled and delivered orders.
            </p>
          </div>

          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#D9B36D] text-white shadow-sm">
            <CurrencyPoundIcon className="h-6 w-6" />
          </div>
        </div>
      </div>

      {/* Search and filters */}

      <section className="rounded-2xl border border-[#E6DDCA] bg-[#FFFEFB] p-4 shadow-[0_2px_12px_rgba(72,54,25,0.035)]">
        <div className="flex flex-col gap-3 sm:flex-row">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A49781]" />

            <input
              type="search"
              placeholder="Search by order number, customer or product..."
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              className="w-full rounded-xl border border-[#E6DDCA] bg-[#FDFBF7] py-3 pl-10 pr-4 text-sm text-[#302719] outline-none transition placeholder:text-[#A69A85] focus:border-[#B88A4A] focus:ring-2 focus:ring-[#B88A4A]/10"
            />
          </div>

          <button
            onClick={() => setShowFilters((previous) => !previous)}
            className={`inline-flex items-center justify-center gap-2 rounded-xl border px-4 py-3 text-sm font-semibold transition ${
              showFilters
                ? "border-[#D7BD92] bg-[#F8F0E2] text-[#80521F]"
                : "border-[#E6DDCA] bg-white text-[#62543E] hover:bg-[#FDF8EF]"
            }`}
          >
            <AdjustmentsHorizontalIcon className="h-4 w-4" />
            Filters

            {showFilters ? (
              <ChevronUpIcon className="h-4 w-4" />
            ) : (
              <ChevronDownIcon className="h-4 w-4" />
            )}
          </button>
        </div>

        {showFilters && (
          <div className="mt-4 border-t border-[#EEE7D9] pt-4">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_auto]">
              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#554832]">
                  Order status
                </label>

                <select
                  value={filterStatus}
                  onChange={(event) =>
                    setFilterStatus(event.target.value as FilterStatus)
                  }
                  className={selectClass}
                >
                  <option value="all">All orders</option>
                  <option value="PENDING_PAYMENT">Awaiting payment</option>
                  <option value="PAID">Paid</option>
                  <option value="FULFILLED">Fulfilled</option>
                  <option value="DELIVERED">Delivered</option>
                  <option value="CANCELLED">Cancelled</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>

              <div>
                <label className="mb-1.5 block text-sm font-semibold text-[#554832]">
                  Sort orders by
                </label>

                <select
                  value={sortBy}
                  onChange={(event) =>
                    setSortBy(event.target.value as SortBy)
                  }
                  className={selectClass}
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="amount-high">Highest amount</option>
                  <option value="amount-low">Lowest amount</option>
                </select>
              </div>

              <div className="flex items-end justify-between gap-3">
                <p className="pb-3 text-xs text-[#81745F]">
                  {filteredOrders.length} result
                  {filteredOrders.length !== 1 ? "s" : ""}
                </p>

                <button
                  onClick={resetFilters}
                  className="mb-2 inline-flex items-center gap-1.5 text-xs font-semibold text-[#9A6426] transition hover:text-[#80521F]"
                >
                  <ArrowPathIcon className="h-3.5 w-3.5" />
                  Reset
                </button>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* Results heading */}

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-base font-bold text-[#302719]">
            Marketplace orders
          </h2>

          <p className="mt-0.5 text-xs text-[#8B7D67]">
            {filteredOrders.length} order
            {filteredOrders.length !== 1 ? "s" : ""} displayed
          </p>
        </div>

        {searchTerm && (
          <button
            onClick={() => setSearchTerm("")}
            className="self-start text-xs font-semibold text-[#9A6426] hover:text-[#80521F]"
          >
            Clear search
          </button>
        )}
      </div>

      {/* Orders grid */}

      {filteredOrders.length === 0 ? (
        <EmptyState
          hasFilters={Boolean(searchTerm || filterStatus !== "all")}
          onReset={resetFilters}
        />
      ) : (
        <div className="grid grid-cols-1 gap-5 xl:grid-cols-2">
          {filteredOrders.map((order, index) => (
            <OrderCard
              key={order.id || order.orderNumber}
              order={order}
              theme={ORDER_CARD_THEMES[index % ORDER_CARD_THEMES.length]}
            />
          ))}
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------------------- */
/* Statistic card                                                             */
/* -------------------------------------------------------------------------- */

function StatCard({
  label,
  value,
  icon: Icon,
  description,
  tone,
}: {
  label: string;
  value: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  description: string;
  tone: "gold" | "sage" | "neutral" | "peach";
}) {
  const tones = {
    gold: {
      background: "bg-[#F6E7C5]",
      border: "border-[#E9D5A8]",
      iconBackground: "bg-[#D9B36D]",
      text: "text-[#66502E]",
      muted: "text-[#917B56]",
    },
    sage: {
      background: "bg-[#E8EBDD]",
      border: "border-[#CFD9C5]",
      iconBackground: "bg-[#A8B99D]",
      text: "text-[#45533D]",
      muted: "text-[#78846E]",
    },
    neutral: {
      background: "bg-[#E5E9E9]",
      border: "border-[#C9D4D5]",
      iconBackground: "bg-[#93A9AD]",
      text: "text-[#43585C]",
      muted: "text-[#74878A]",
    },
    peach: {
      background: "bg-[#F8E4D3]",
      border: "border-[#EFC9AE]",
      iconBackground: "bg-[#EFA77F]",
      text: "text-[#684936]",
      muted: "text-[#92715C]",
    },
  };

  const style = tones[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border ${style.border} ${style.background} p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(48,39,25,0.08)]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.1em] ${style.muted}`}
          >
            {label}
          </p>

          <p
            className={`mt-3 break-words text-2xl font-bold tracking-tight ${style.text}`}
          >
            {value}
          </p>

          <p className={`mt-1 text-[10px] ${style.muted}`}>
            {description}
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
/* Order card                                                                 */
/* -------------------------------------------------------------------------- */

function OrderCard({
  order,
  theme,
}: {
  order: MarketplaceOrder;
  theme: OrderTheme;
}) {
  const status = getStatusDetails(order.status);
  const customerName = getCustomerName(order);
  const customerEmail = getCustomerEmail(order);
  const items = order.items || [];
  const itemCount = getItemCount(order);
  const total = getOrderTotal(order);

  const orderHref = `/dashboard/marketplace/orders/${encodeURIComponent(
    order.orderNumber
  )}`;

  const paymentLabel =
    order.paymentStatus ||
    (order.status?.toUpperCase() === "PENDING_PAYMENT"
      ? "Pending"
      : ["PAID", "FULFILLED", "DELIVERED"].includes(
          order.status?.toUpperCase() || ""
        )
        ? "Paid"
        : "See order details");

  return (
    <article
      className={`group overflow-hidden rounded-2xl border-2 ${theme.background} ${theme.border} shadow-sm transition-all duration-300 hover:-translate-y-1 hover:shadow-lg`}
    >
      {/* Header */}

      <div
        className={`flex flex-col gap-3 border-b ${theme.divider} px-5 py-4 sm:flex-row sm:items-start sm:justify-between`}
      >
        <div className="min-w-0">
          <p
            className={`text-[10px] font-bold uppercase tracking-[0.12em] ${theme.muted}`}
          >
            Order reference
          </p>

          <h3 className={`mt-1 break-all text-base font-bold ${theme.text}`}>
            {order.orderNumber || "Order reference unavailable"}
          </h3>

          <p className={`mt-1 text-xs ${theme.muted}`}>
            Placed on {formatDate(order.createdAt)}
          </p>
        </div>

        <span
          className={`inline-flex w-fit shrink-0 items-center gap-2 rounded-full border px-3 py-1.5 text-[10px] font-bold ${status.className}`}
        >
          <span className={`h-1.5 w-1.5 rounded-full ${status.dot}`} />
          {status.label}
        </span>
      </div>

      {/* Main content */}

      <div className="space-y-4 p-5">
        {/* Customer */}

        <div className="flex items-center gap-3">
          <div
            className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${theme.icon}`}
          >
            <UserIcon className="h-5 w-5" />
          </div>

          <div className="min-w-0">
            <p
              className={`text-[10px] font-semibold uppercase tracking-wide ${theme.muted}`}
            >
              Customer
            </p>

            <p className={`mt-0.5 truncate text-sm font-bold ${theme.text}`}>
              {customerName}
            </p>

            {customerEmail && (
              <p className={`mt-0.5 truncate text-xs ${theme.muted}`}>
                {customerEmail}
              </p>
            )}

            {order.shippingCity && (
              <p className={`mt-0.5 truncate text-xs ${theme.muted}`}>
                {order.shippingCity}
                {order.shippingCountry
                  ? `, ${order.shippingCountry}`
                  : ""}
              </p>
            )}
          </div>
        </div>

        {/* Ordered items */}

        <div
          className={`rounded-xl border ${theme.panelBorder} ${theme.panel} p-3.5`}
        >
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <ShoppingBagIcon className={`h-4 w-4 ${theme.muted}`} />

              <p className={`text-xs font-bold ${theme.text}`}>
                Ordered items
              </p>
            </div>

            <span className={`text-[10px] font-semibold ${theme.muted}`}>
              {itemCount} item{itemCount !== 1 ? "s" : ""}
            </span>
          </div>

          {items.length > 0 ? (
            <div className="mt-3 space-y-2.5">
              {items.slice(0, 3).map((item, index) => (
                <div
                  key={item.id || `${getItemName(item)}-${index}`}
                  className="flex items-center justify-between gap-3"
                >
                  <p className={`min-w-0 truncate text-xs ${theme.text}`}>
                    {getItemName(item)}
                    <span className={`ml-1.5 ${theme.muted}`}>
                      × {item.quantity || 1}
                    </span>
                  </p>

                  <p className={`shrink-0 text-xs font-semibold ${theme.text}`}>
                    {formatCurrency(
                      Number(
                        item.totalPrice ??
                          item.subtotal ??
                          (item.unitPrice ?? item.price ?? 0) *
                            (item.quantity || 1)
                      ),
                      order.currency
                    )}
                  </p>
                </div>
              ))}

              {items.length > 3 && (
                <p className={`pt-1 text-[10px] font-semibold ${theme.muted}`}>
                  +{items.length - 3} more product
                  {items.length - 3 !== 1 ? "s" : ""}
                </p>
              )}
            </div>
          ) : order.firstItemName ? (
            <div className="mt-3 flex items-center justify-between gap-3">
              <p className={`min-w-0 truncate text-xs font-medium ${theme.text}`}>
                {order.firstItemName}
                {itemCount > 1 && (
                  <span className={`ml-1.5 ${theme.muted}`}>
                    and {itemCount - 1} more
                  </span>
                )}
              </p>
            </div>
          ) : (
            <p className={`mt-3 text-xs ${theme.muted}`}>
              Item details are not available.
            </p>
          )}
        </div>

        {/* Total */}

        <div className="flex items-end justify-between gap-3">
          <div>
            <p
              className={`text-[10px] font-semibold uppercase tracking-wide ${theme.muted}`}
            >
              Order total
            </p>

            <p className={`mt-1 text-xl font-bold tracking-tight ${theme.text}`}>
              {formatCurrency(total, order.currency)}
            </p>
          </div>

          <div className="text-right">
            <p
              className={`text-[10px] font-semibold uppercase tracking-wide ${theme.muted}`}
            >
              Payment
            </p>

            <p className={`mt-1 text-xs font-semibold ${theme.text}`}>
              {paymentLabel}
            </p>
          </div>
        </div>

        {/* Footer */}

        <div
          className={`flex items-center justify-between gap-3 border-t ${theme.divider} pt-4`}
        >
          <span
            className={`inline-flex items-center gap-1.5 text-[10px] ${theme.muted}`}
          >
            <CalendarIcon className="h-3.5 w-3.5" />
            {formatDate(order.createdAt)}
          </span>

          <Link
            href={orderHref}
            className="inline-flex items-center gap-2 rounded-xl bg-[#9A6426] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-[#80521F]"
          >
            <EyeIcon className="h-4 w-4" />
            View order
            <ArrowRightIcon className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </article>
  );
}

/* -------------------------------------------------------------------------- */
/* Empty state                                                                */
/* -------------------------------------------------------------------------- */

function EmptyState({
  hasFilters,
  onReset,
}: {
  hasFilters: boolean;
  onReset: () => void;
}) {
  return (
    <div className="rounded-2xl border border-dashed border-[#DCCFB8] bg-[#FFFEFB] px-6 py-14 text-center">
      <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl border border-[#EADCC3] bg-[#F8F0E2]">
        {hasFilters ? (
          <MagnifyingGlassIcon className="h-8 w-8 text-[#9A6426]" />
        ) : (
          <ClipboardDocumentListIcon className="h-8 w-8 text-[#9A6426]" />
        )}
      </div>

      <h3 className="mt-5 text-lg font-bold text-[#302719]">
        {hasFilters ? "No matching orders" : "No marketplace orders yet"}
      </h3>

      <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-[#81745F]">
        {hasFilters
          ? "We couldn't find any orders matching your current search or filters. Try adjusting your criteria."
          : "When customers purchase products from your marketplace, their orders will appear here."}
      </p>

      {hasFilters && (
        <button onClick={onReset} className={`${secondaryButton} mt-6`}>
          <ArrowPathIcon className="h-4 w-4" />
          Clear filters
        </button>
      )}
    </div>
  );
}
