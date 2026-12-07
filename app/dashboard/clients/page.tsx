
"use client";

import { useHydrated } from "@/lib/useHydrated";

import { useState, useEffect, useMemo } from "react";
import {
  MagnifyingGlassIcon,
  UserGroupIcon,
  EnvelopeIcon,
  PhoneIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  CurrencyPoundIcon,
  UserIcon,
  ChevronRightIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  totalBookings: number;
  totalSpent: number;
  lastVisit: string | null;
  createdAt: string;
  notes?: string;
}

const SORT_OPTIONS = [
  { value: "recent", label: "Most recent" },
  { value: "name-asc", label: "Name: A–Z" },
  { value: "bookings-desc", label: "Most bookings" },
  { value: "spent-desc", label: "Highest spend" },
];

/* ------------------------------------------------------------------ */
/* Client card themes                                                  */
/* ------------------------------------------------------------------ */

const CLIENT_CARD_THEMES = [
  {
    name: "peach",
    background: "bg-[#F8E4D3]",
    border: "border-[#EFC9AE]",
    text: "text-[#684936]",
    muted: "text-[#92715C]",
    accent: "text-[#A66A4E]",
    icon: "bg-[#EFA77F] text-white",
    badge: "bg-[#FBEDE3] text-[#80543D]",
    hover: "hover:border-[#DDAF91]",
    divider: "border-[#EBCDB9]",
    panel: "bg-[#FFF8F3]",
    panelBorder: "border-[#F0D9C9]",
  },
  {
    name: "sage",
    background: "bg-[#E8EBDD]",
    border: "border-[#CFD9C5]",
    text: "text-[#45533D]",
    muted: "text-[#78846E]",
    accent: "text-[#627B57]",
    icon: "bg-[#A8B99D] text-white",
    badge: "bg-[#F1F4EC] text-[#53654B]",
    hover: "hover:border-[#A8B99D]",
    divider: "border-[#D2DCCB]",
    panel: "bg-[#FAFCF8]",
    panelBorder: "border-[#D8E0D1]",
  },
  {
    name: "gold",
    background: "bg-[#F6E7C5]",
    border: "border-[#E9D5A8]",
    text: "text-[#66502E]",
    muted: "text-[#917B56]",
    accent: "text-[#9A742F]",
    icon: "bg-[#D9B36D] text-white",
    badge: "bg-[#FBF2DF] text-[#80612C]",
    hover: "hover:border-[#D9B36D]",
    divider: "border-[#EBD9B5]",
    panel: "bg-[#FFFCF4]",
    panelBorder: "border-[#EEDDBA]",
  },
  {
    name: "blue-grey",
    background: "bg-[#E5E9E9]",
    border: "border-[#C9D4D5]",
    text: "text-[#43585C]",
    muted: "text-[#74878A]",
    accent: "text-[#607A7E]",
    icon: "bg-[#93A9AD] text-white",
    badge: "bg-[#EEF2F2] text-[#52676B]",
    hover: "hover:border-[#93A9AD]",
    divider: "border-[#D1DCDD]",
    panel: "bg-[#FAFCFC]",
    panelBorder: "border-[#D5DEDF]",
  },
] as const;

type ClientCardTheme = (typeof CLIENT_CARD_THEMES)[number];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";

  const d = new Date(iso);

  if (isNaN(d.getTime())) return "—";

  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const initials = (name: string) =>
  name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase() ?? "")
    .join("");

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function ClientsPage() {
  const [referenceTime] = useState(Date.now);
  const [clients, setClients] = useState<Client[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [sortBy, setSortBy] = useState("recent");
  const [selectedClient, setSelectedClient] = useState<Client | null>(null);

  /* ---------- Load clients ---------- */

  useEffect(() => {
    const loadClients = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          setLoading(false);
          setError("You are not signed in.");
          return;
        }

        const res = await fetch("/api/auth/clients", {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (res.status === 401 || res.status === 403) {
          setLoading(false);
          setError("Your session expired. Please sign in again.");
          return;
        }

        if (!res.ok) {
          throw new Error(`Failed to load clients (${res.status})`);
        }

        const json = await res.json();
        const raw = Array.isArray(json) ? json : json.data || [];

        const mapped: Client[] = raw.map((c: { id?: string | number; email?: string; name?: string; firstName?: string; lastName?: string; phone?: string; phoneNumber?: string; totalBookings?: number; totalSpent?: number | string; lastVisit?: string; createdAt?: string; notes?: string }) => ({
          id: String(c.id ?? c.email ?? ""),
          name:
            c.name ||
            `${c.firstName ?? ""} ${c.lastName ?? ""}`.trim() ||
            "Unnamed",
          email: c.email || "",
          phone: c.phone || c.phoneNumber || "",
          totalBookings: c.totalBookings ?? 0,
          totalSpent: Number(c.totalSpent) || 0,
          lastVisit: c.lastVisit || null,
          createdAt: c.createdAt || "",
          notes: c.notes || "",
        }));

        setClients(mapped);
      } catch (err) {
        console.error("Error loading clients:", err);

        setError(
          err instanceof Error ? err.message : "Failed to load clients"
        );

        setClients([]);
      } finally {
        setLoading(false);
      }
    };

    loadClients();
  }, []);

  /* ---------- Session expiry ---------- */

  useEffect(() => {
    const handler = () => {
      setSelectedClient(null);
      setError(null);
    };

    window.addEventListener("session-expiring", handler);

    return () => window.removeEventListener("session-expiring", handler);
  }, []);

  /* ---------- Derived clients ---------- */

  const filtered = useMemo(() => {
    let result = [...clients];

    if (searchTerm.trim()) {
      const term = searchTerm.toLowerCase();

      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(term) ||
          c.email.toLowerCase().includes(term) ||
          c.phone.toLowerCase().includes(term)
      );
    }

    switch (sortBy) {
      case "name-asc":
        result.sort((a, b) => a.name.localeCompare(b.name));
        break;

      case "bookings-desc":
        result.sort((a, b) => b.totalBookings - a.totalBookings);
        break;

      case "spent-desc":
        result.sort((a, b) => b.totalSpent - a.totalSpent);
        break;

      case "recent":
      default:
        result.sort((a, b) => {
          const aTime = a.lastVisit
            ? new Date(a.lastVisit).getTime()
            : 0;

          const bTime = b.lastVisit
            ? new Date(b.lastVisit).getTime()
            : 0;

          return bTime - aTime;
        });
        break;
    }

    return result;
  }, [clients, searchTerm, sortBy]);

  /* ---------- Statistics ---------- */

  const stats = useMemo(() => {
    const totalRevenue = clients.reduce(
      (sum, c) => sum + c.totalSpent,
      0
    );

    return {
      total: clients.length,

      active: clients.filter((c) => {
        if (!c.lastVisit) return false;

        const visitTime = new Date(c.lastVisit).getTime();

        if (isNaN(visitTime)) return false;

        const days =
          (referenceTime - visitTime) / (1000 * 60 * 60 * 24);

        return days >= 0 && days <= 90;
      }).length,

      totalRevenue,

      avgSpend:
        clients.length > 0
          ? totalRevenue / clients.length
          : 0,
    };
  }, [clients, referenceTime]);

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <>
      {/* Page heading */}

      <div className="mb-7">
        <div className="mb-2 flex items-center gap-2 text-xs text-[#A58A72]">
          <UserGroupIcon className="h-4 w-4" />
          <span>Salon management</span>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="text-[#805C46]">Clients</span>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-2xl font-bold text-[#684936] md:text-3xl">
              Clients
            </h1>

            <p className="mt-1 text-sm text-[#92715C]">
              Manage your salon relationships and client activity.
            </p>
          </div>

          <div className="text-xs text-[#92715C]">
            {clients.length} registered client
            {clients.length !== 1 ? "s" : ""}
          </div>
        </div>
      </div>

      {/* Error message */}

      {error && (
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#E9D5A8] bg-[#FBF2DF] p-4">
          <ExclamationTriangleIcon className="h-5 w-5 shrink-0 text-[#9A742F]" />

          <p className="flex-1 text-sm text-[#80612C]">{error}</p>

          <button
            onClick={() => setError(null)}
            className="text-[#9A742F] transition-colors hover:text-[#66502E]"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="mb-7 grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard
          label="Total clients"
          value={stats.total.toString()}
          description="Registered in your salon"
          icon={UserGroupIcon}
          tone="peach"
        />

        <StatCard
          label="Active clients"
          value={stats.active.toString()}
          description="Visited in the last 90 days"
          icon={UserIcon}
          tone="sage"
        />

        <StatCard
          label="Total revenue"
          value={formatCurrency(stats.totalRevenue)}
          description="Revenue from all clients"
          icon={CurrencyPoundIcon}
          tone="gold"
        />

        <StatCard
          label="Average spend"
          value={formatCurrency(stats.avgSpend)}
          description="Per registered client"
          icon={CurrencyPoundIcon}
          tone="neutral"
        />
      </div>

      {/* Search and sorting */}

      <div className="mb-5 rounded-2xl border border-[#EDE3D8] bg-white p-4 shadow-sm">
        <div className="flex flex-col items-stretch gap-3 sm:flex-row sm:items-center">
          <div className="relative flex-1">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#A58A72]" />

            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full rounded-xl border border-[#EDE3D8] bg-[#FBF8F4] py-3 pl-10 pr-4 text-sm text-[#684936] placeholder-[#B8A493] transition-all focus:border-[#C9A783] focus:outline-none focus:ring-2 focus:ring-[#E9D5C0]/40"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="rounded-xl border border-[#EDE3D8] bg-[#FBF8F4] px-4 py-3 text-sm text-[#684936] transition-all focus:border-[#C9A783] focus:outline-none"
          >
            {SORT_OPTIONS.map((opt) => (
              <option
                key={opt.value}
                value={opt.value}
                className="bg-white text-[#684936]"
              >
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Results count */}

      <div className="mb-4 flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-[#684936]">
            Client directory
          </h2>

          <p className="mt-0.5 text-xs text-[#A58A72]">
            {filtered.length} result
            {filtered.length !== 1 ? "s" : ""}
            {searchTerm ? ` for "${searchTerm}"` : ""}
          </p>
        </div>
      </div>

      {/* Loading state */}

      {loading ? (
        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-52 animate-pulse rounded-2xl border border-[#EDE3D8] bg-[#F5EFE8]"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        /* Empty state */

        <div className="rounded-3xl border border-[#EDE3D8] bg-white p-10 text-center shadow-sm md:p-14">
          <div className="mb-5 flex justify-center">
            <div className="rounded-2xl border border-[#EFC9AE] bg-[#F8E4D3] p-5">
              <UserGroupIcon className="h-10 w-10 text-[#A66A4E]" />
            </div>
          </div>

          <h3 className="mb-2 text-lg font-semibold text-[#684936]">
            {searchTerm ? "No matching clients" : "No clients yet"}
          </h3>

          <p className="mx-auto max-w-sm text-sm text-[#92715C]">
            {searchTerm
              ? "We couldn't find any clients matching your search. Try another name, email or phone number."
              : "Your client directory will grow automatically as customers book appointments with your salon."}
          </p>

          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="mt-5 rounded-lg bg-[#F8E4D3] px-4 py-2 text-sm font-semibold text-[#80543D] transition-colors hover:bg-[#F2D8C3]"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        /* Client cards */

        <div className="grid grid-cols-1 gap-4 xl:grid-cols-2">
          {filtered.map((client, index) => {
            const theme =
              CLIENT_CARD_THEMES[index % CLIENT_CARD_THEMES.length];

            return (
              <button
                key={client.id}
                type="button"
                onClick={() => setSelectedClient(client)}
                className={`group w-full overflow-hidden rounded-2xl border ${theme.border} ${theme.background} p-5 text-left shadow-sm transition-all duration-300 ${theme.hover} hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(48,39,25,0.08)] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B78B62]`}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}

                  <div
                    className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-xl ${theme.icon} text-base font-bold shadow-sm transition-transform duration-300 group-hover:scale-105`}
                  >
                    {initials(client.name) || "?"}
                  </div>

                  {/* Client information */}

                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p className={`truncate text-sm font-bold ${theme.text}`}>
                          {client.name}
                        </p>

                        <p className={`mt-1 text-xs ${theme.muted}`}>
                          Client since {formatDate(client.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 rounded-full px-2.5 py-1 text-[10px] font-semibold ${theme.badge}`}
                      >
                        {client.totalBookings} bookings
                      </span>
                    </div>

                    {/* Contact details */}

                    <div className="mt-4 space-y-2">
                      {client.email && (
                        <div className={`flex items-center gap-2 text-xs ${theme.muted}`}>
                          <EnvelopeIcon className="h-3.5 w-3.5 shrink-0" />

                          <span className="truncate">{client.email}</span>
                        </div>
                      )}

                      {client.phone && (
                        <div className={`flex items-center gap-2 text-xs ${theme.muted}`}>
                          <PhoneIcon className="h-3.5 w-3.5 shrink-0" />

                          <span>{client.phone}</span>
                        </div>
                      )}

                      {!client.email && !client.phone && (
                        <p className={`text-xs ${theme.muted}`}>
                          No contact information available
                        </p>
                      )}
                    </div>

                    {/* Financial and visit information */}

                    <div className={`mt-4 border-t ${theme.divider} pt-4`}>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p className={`text-[10px] uppercase tracking-wider ${theme.muted}`}>
                            Total spent
                          </p>

                          <p className={`mt-1 text-base font-bold ${theme.accent}`}>
                            {formatCurrency(client.totalSpent)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p className={`text-[10px] uppercase tracking-wider ${theme.muted}`}>
                            Last visit
                          </p>

                          <p className={`mt-1 text-sm font-semibold ${theme.text}`}>
                            {formatDate(client.lastVisit)}
                          </p>
                        </div>
                      </div>
                    </div>

                    {/* View profile hint */}

                    <div className={`mt-4 flex items-center justify-between border-t ${theme.divider} pt-3`}>
                      <span className={`text-[10px] font-semibold ${theme.muted}`}>
                        View client profile
                      </span>

                      <ChevronRightIcon
                        className={`h-4 w-4 ${theme.accent} transition-transform group-hover:translate-x-1`}
                      />
                    </div>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}

      {/* Client details modal */}

      {selectedClient && (
        <ClientModal
          client={selectedClient}
          onClose={() => setSelectedClient(null)}
        />
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Statistics card                                                     */
/* ------------------------------------------------------------------ */

function StatCard({
  label,
  value,
  description,
  icon: Icon,
  tone,
}: {
  label: string;
  value: string;
  description: string;
  icon: React.ElementType;
  tone: "peach" | "sage" | "gold" | "neutral";
}) {
  const tones = {
    peach: {
      background: "bg-[#F8E4D3]",
      border: "border-[#EFC9AE]",
      iconBackground: "bg-[#EFA77F]",
      text: "text-[#684936]",
      muted: "text-[#92715C]",
    },
    sage: {
      background: "bg-[#E8EBDD]",
      border: "border-[#CFD9C5]",
      iconBackground: "bg-[#A8B99D]",
      text: "text-[#45533D]",
      muted: "text-[#78846E]",
    },
    gold: {
      background: "bg-[#F6E7C5]",
      border: "border-[#E9D5A8]",
      iconBackground: "bg-[#D9B36D]",
      text: "text-[#66502E]",
      muted: "text-[#917B56]",
    },
    neutral: {
      background: "bg-[#E5E9E9]",
      border: "border-[#C9D4D5]",
      iconBackground: "bg-[#93A9AD]",
      text: "text-[#43585C]",
      muted: "text-[#74878A]",
    },
  };

  const style = tones[tone];

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border ${style.border} ${style.background} p-4 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_10px_25px_rgba(48,39,25,0.08)]`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className={`text-[10px] font-bold uppercase tracking-[0.1em] ${style.muted}`}>
            {label}
          </p>

          <p className={`mt-3 break-words text-2xl font-bold tracking-tight ${style.text}`}>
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

/* ------------------------------------------------------------------ */
/* Client detail modal                                                 */
/* ------------------------------------------------------------------ */

function ClientModal({
  client,
  onClose,
}: {
  client: Client;
  onClose: () => void;
}) {
  const mounted = useHydrated();


  useEffect(() => {
    if (!mounted) return;

    const handleEscape = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        onClose();
      }
    };

    window.addEventListener("keydown", handleEscape);

    return () => window.removeEventListener("keydown", handleEscape);
  }, [mounted, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-[200] flex items-end justify-center overflow-y-auto bg-[#3D2B20]/50 p-0 backdrop-blur-sm sm:items-center sm:p-4 md:pl-72"
      onClick={onClose}
    >
      <div
        className="relative my-0 w-full max-w-lg overflow-hidden rounded-t-3xl border border-[#EDE3D8] bg-[#FFFCF8] shadow-2xl sm:my-8 sm:rounded-3xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}

        <div className="border-b border-[#EBCDB9] bg-[#F8E4D3] px-6 py-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] font-semibold uppercase tracking-widest text-[#A66A4E]">
                Client profile
              </p>

              <h2 className="mt-1 text-lg font-bold text-[#684936]">
                Client details
              </h2>
            </div>

            <button
              onClick={onClose}
              className="rounded-xl border border-[#EFC9AE] bg-[#FFF8F3] p-2 text-[#92715C] transition-colors hover:bg-white"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal content */}

        <div className="space-y-5 p-6">
          {/* Client identity */}

          <div className="flex items-center gap-4">
            <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-[#EFC9AE] bg-[#EFA77F] text-lg font-bold text-white shadow-sm">
              {initials(client.name) || "?"}
            </div>

            <div className="min-w-0">
              <h3 className="truncate text-lg font-bold text-[#684936]">
                {client.name}
              </h3>

              <p className="mt-1 text-xs text-[#92715C]">
                Client since {formatDate(client.createdAt)}
              </p>
            </div>
          </div>

          {/* Contact information */}

          <div className="rounded-2xl border border-[#EFC9AE] bg-[#F8E4D3] p-4">
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-[#A66A4E]">
              Contact information
            </p>

            {client.email && (
              <div className="flex items-center gap-3 rounded-xl border border-[#F0D9C9] bg-[#FFF8F3] p-3 text-sm">
                <div className="rounded-lg bg-[#EFA77F] p-2 text-white">
                  <EnvelopeIcon className="h-4 w-4" />
                </div>

                <span className="break-all text-[#684936]">
                  {client.email}
                </span>
              </div>
            )}

            {client.phone && (
              <div className="mt-2 flex items-center gap-3 rounded-xl border border-[#F0D9C9] bg-[#FFF8F3] p-3 text-sm">
                <div className="rounded-lg bg-[#EFA77F] p-2 text-white">
                  <PhoneIcon className="h-4 w-4" />
                </div>

                <span className="text-[#684936]">
                  {client.phone}
                </span>
              </div>
            )}

            {!client.email && !client.phone && (
              <p className="text-sm text-[#92715C]">
                No contact information available.
              </p>
            )}
          </div>

          {/* Client statistics */}

          <div>
            <p className="mb-3 text-[10px] font-semibold uppercase tracking-wider text-[#A58A72]">
              Client activity
            </p>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="rounded-xl border border-[#EFC9AE] bg-[#F8E4D3] p-3 text-center transition hover:-translate-y-0.5">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#EFA77F] text-white">
                  <CalendarIcon className="h-4 w-4" />
                </div>

                <p className="text-lg font-bold text-[#684936]">
                  {client.totalBookings}
                </p>

                <p className="mt-1 text-[9px] uppercase tracking-wider text-[#92715C]">
                  Bookings
                </p>
              </div>

              <div className="rounded-xl border border-[#CFD9C5] bg-[#E8EBDD] p-3 text-center transition hover:-translate-y-0.5">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#A8B99D] text-white">
                  <CurrencyPoundIcon className="h-4 w-4" />
                </div>

                <p className="break-all text-sm font-bold text-[#45533D]">
                  {formatCurrency(client.totalSpent)}
                </p>

                <p className="mt-1 text-[9px] uppercase tracking-wider text-[#78846E]">
                  Total spent
                </p>
              </div>

              <div className="rounded-xl border border-[#E9D5A8] bg-[#F6E7C5] p-3 text-center transition hover:-translate-y-0.5">
                <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-lg bg-[#D9B36D] text-white">
                  <CalendarIcon className="h-4 w-4" />
                </div>

                <p className="mt-1 text-xs font-bold text-[#66502E]">
                  {formatDate(client.lastVisit)}
                </p>

                <p className="mt-2 text-[9px] uppercase tracking-wider text-[#917B56]">
                  Last visit
                </p>
              </div>
            </div>
          </div>

          {/* Client notes */}

          {client.notes && (
            <div className="rounded-2xl border border-[#C9D4D5] bg-[#E5E9E9] p-4">
              <div className="mb-2 flex items-center gap-2">
                <div className="flex h-7 w-7 items-center justify-center rounded-lg bg-[#93A9AD] text-white">
                  <UserIcon className="h-4 w-4" />
                </div>

                <p className="text-[10px] font-semibold uppercase tracking-wider text-[#607A7E]">
                  Client notes
                </p>
              </div>

              <p className="whitespace-pre-wrap text-sm leading-relaxed text-[#43585C]">
                {client.notes}
              </p>
            </div>
          )}

          {/* Close button */}

          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#9A6426] py-3 text-sm font-semibold text-white shadow-sm transition-colors hover:bg-[#80521F]"
          >
            Close profile
          </button>
        </div>
      </div>
    </div>
  );
}
