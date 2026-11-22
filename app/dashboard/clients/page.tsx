
"use client";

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
    icon: "bg-[#F9E7DA] text-[#A66A4E]",
    badge: "bg-[#FBEDE3] text-[#80543D]",
    hover: "hover:border-[#DDAF91]",
  },
  {
    name: "sage",
    background: "bg-[#E8EBDD]",
    border: "border-[#CFD9C5]",
    text: "text-[#45533D]",
    muted: "text-[#78846E]",
    accent: "text-[#627B57]",
    icon: "bg-[#E7EFE2] text-[#627B57]",
    badge: "bg-[#F1F4EC] text-[#53654B]",
    hover: "hover:border-[#A8B99D]",
  },
  {
    name: "gold",
    background: "bg-[#F6E7C5]",
    border: "border-[#E9D5A8]",
    text: "text-[#66502E]",
    muted: "text-[#917B56]",
    accent: "text-[#9A742F]",
    icon: "bg-[#F8EDDA] text-[#9A742F]",
    badge: "bg-[#FBF2DF] text-[#80612C]",
    hover: "hover:border-[#D9B36D]",
  },
  {
    name: "blue-grey",
    background: "bg-[#E5E9E9]",
    border: "border-[#C9D4D5]",
    text: "text-[#43585C]",
    muted: "text-[#74878A]",
    accent: "text-[#607A7E]",
    icon: "bg-[#E9EFEF] text-[#607A7E]",
    badge: "bg-[#EEF2F2] text-[#52676B]",
    hover: "hover:border-[#93A9AD]",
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

        const mapped: Client[] = raw.map((c: any) => ({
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
          (Date.now() - visitTime) / (1000 * 60 * 60 * 24);

        return days >= 0 && days <= 90;
      }).length,

      totalRevenue,

      avgSpend:
        clients.length > 0
          ? totalRevenue / clients.length
          : 0,
    };
  }, [clients]);

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <>
      {/* Page heading */}

      <div className="mb-7">
        <div className="flex items-center gap-2 text-xs text-[#A58A72] mb-2">
          <UserGroupIcon className="h-4 w-4" />
          <span>Salon management</span>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="text-[#805C46]">Clients</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-3">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#684936]">
              Clients
            </h1>

            <p className="text-[#92715C] text-sm mt-1">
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
        <div className="mb-5 p-4 rounded-xl bg-[#FBF2DF] border border-[#E9D5A8] flex items-center gap-3">
          <ExclamationTriangleIcon className="h-5 w-5 text-[#9A742F] flex-shrink-0" />

          <p className="text-[#80612C] text-sm flex-1">
            {error}
          </p>

          <button
            onClick={() => setError(null)}
            className="text-[#9A742F] hover:text-[#66502E] transition-colors"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Statistics */}

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4 mb-7">
        <StatCard
          label="Total clients"
          value={stats.total.toString()}
          icon={UserGroupIcon}
          color="text-[#A66A4E]"
          iconBg="bg-[#F9E7DA]"
        />

        <StatCard
          label="Active (90d)"
          value={stats.active.toString()}
          icon={UserIcon}
          color="text-[#627B57]"
          iconBg="bg-[#E7EFE2]"
        />

        <StatCard
          label="Total revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={CurrencyPoundIcon}
          color="text-[#9A742F]"
          iconBg="bg-[#F8EDDA]"
        />

        <StatCard
          label="Average spend"
          value={formatCurrency(stats.avgSpend)}
          icon={CurrencyPoundIcon}
          color="text-[#607A7E]"
          iconBg="bg-[#E9EFEF]"
        />
      </div>

      {/* Search and sorting */}

      <div className="bg-white rounded-2xl border border-[#EDE3D8] p-4 mb-5 shadow-sm">
        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-[#A58A72]" />

            <input
              type="text"
              placeholder="Search by name, email or phone..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full bg-[#FBF8F4] border border-[#EDE3D8] rounded-xl pl-10 pr-4 py-3 text-sm text-[#684936] placeholder-[#B8A493] focus:outline-none focus:border-[#C9A783] focus:ring-2 focus:ring-[#E9D5C0]/40 transition-all"
            />
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className="bg-[#FBF8F4] border border-[#EDE3D8] rounded-xl px-4 py-3 text-sm text-[#684936] focus:outline-none focus:border-[#C9A783] transition-all"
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

      <div className="flex items-center justify-between mb-4">
        <div>
          <h2 className="text-sm font-semibold text-[#684936]">
            Client directory
          </h2>

          <p className="text-xs text-[#A58A72] mt-0.5">
            {filtered.length} result
            {filtered.length !== 1 ? "s" : ""}
            {searchTerm ? ` for "${searchTerm}"` : ""}
          </p>
        </div>
      </div>

      {/* Loading state */}

      {loading ? (
        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div
              key={i}
              className="h-52 rounded-2xl bg-[#F5EFE8] border border-[#EDE3D8] animate-pulse"
            />
          ))}
        </div>
      ) : filtered.length === 0 ? (
        /* Empty state */

        <div className="bg-white rounded-3xl border border-[#EDE3D8] p-10 md:p-14 text-center shadow-sm">
          <div className="flex justify-center mb-5">
            <div className="p-5 rounded-2xl bg-[#F9E7DA] border border-[#EFC9AE]">
              <UserGroupIcon className="h-10 w-10 text-[#A66A4E]" />
            </div>
          </div>

          <h3 className="text-lg font-semibold text-[#684936] mb-2">
            {searchTerm ? "No matching clients" : "No clients yet"}
          </h3>

          <p className="text-[#92715C] text-sm max-w-sm mx-auto">
            {searchTerm
              ? "We couldn't find any clients matching your search. Try another name, email or phone number."
              : "Your client directory will grow automatically as customers book appointments with your salon."}
          </p>

          {searchTerm && (
            <button
              onClick={() => setSearchTerm("")}
              className="mt-5 px-4 py-2 rounded-lg bg-[#F8E4D3] text-[#80543D] text-sm font-semibold hover:bg-[#F2D8C3] transition-colors"
            >
              Clear search
            </button>
          )}
        </div>
      ) : (
        /* Client cards */

        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4">
          {filtered.map((client, index) => {
            const theme =
              CLIENT_CARD_THEMES[
                index % CLIENT_CARD_THEMES.length
              ];

            return (
              <button
                key={client.id}
                type="button"
                onClick={() => setSelectedClient(client)}
                className={`w-full text-left group rounded-2xl border ${theme.border} ${theme.background} ${theme.hover} transition-all duration-200 overflow-hidden p-5 shadow-sm hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B78B62]`}
              >
                <div className="flex items-start gap-4">
                  {/* Avatar */}

                  <div
                    className={`w-12 h-12 rounded-xl ${theme.icon} flex items-center justify-center text-base font-bold flex-shrink-0`}
                  >
                    {initials(client.name) || "?"}
                  </div>

                  {/* Client information */}

                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-3">
                      <div className="min-w-0">
                        <p
                          className={`text-sm font-bold ${theme.text} truncate`}
                        >
                          {client.name}
                        </p>

                        <p className={`text-xs ${theme.muted} mt-1`}>
                          Client since {formatDate(client.createdAt)}
                        </p>
                      </div>

                      <span
                        className={`shrink-0 text-[10px] font-semibold px-2.5 py-1 rounded-full ${theme.badge}`}
                      >
                        {client.totalBookings} bookings
                      </span>
                    </div>

                    {/* Contact details */}

                    <div className="mt-4 space-y-2">
                      {client.email && (
                        <div
                          className={`flex items-center gap-2 text-xs ${theme.muted}`}
                        >
                          <EnvelopeIcon className="h-3.5 w-3.5 flex-shrink-0" />

                          <span className="truncate">
                            {client.email}
                          </span>
                        </div>
                      )}

                      {client.phone && (
                        <div
                          className={`flex items-center gap-2 text-xs ${theme.muted}`}
                        >
                          <PhoneIcon className="h-3.5 w-3.5 flex-shrink-0" />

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

                    <div className={`border-t ${theme.border} mt-4 pt-4`}>
                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <p
                            className={`text-[10px] uppercase tracking-wider ${theme.muted}`}
                          >
                            Total spent
                          </p>

                          <p
                            className={`text-base font-bold ${theme.accent} mt-1`}
                          >
                            {formatCurrency(client.totalSpent)}
                          </p>
                        </div>

                        <div className="text-right">
                          <p
                            className={`text-[10px] uppercase tracking-wider ${theme.muted}`}
                          >
                            Last visit
                          </p>

                          <p
                            className={`text-sm font-semibold ${theme.text} mt-1`}
                          >
                            {formatDate(client.lastVisit)}
                          </p>
                        </div>
                      </div>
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
  icon: Icon,
  color,
  iconBg,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  color: string;
  iconBg: string;
}) {
  return (
    <div className="bg-white rounded-2xl p-4 border border-[#EDE3D8] hover:border-[#D9C7B5] transition-all shadow-sm">
      <div className="flex items-center justify-between mb-3">
        <div
          className={`p-2.5 rounded-xl ${iconBg}`}
        >
          <Icon className={`h-5 w-5 ${color}`} />
        </div>

        <span className="text-[10px] font-medium uppercase tracking-wider text-[#B8A493]">
          Overview
        </span>
      </div>

      <p className="text-xl md:text-2xl font-bold text-[#684936] break-words">
        {value}
      </p>

      <p className="text-[11px] text-[#92715C] mt-1 uppercase tracking-wide">
        {label}
      </p>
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
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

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
      className="fixed inset-0 z-[200] flex items-end sm:items-center justify-center p-0 sm:p-4 md:pl-72 bg-[#3D2B20]/50 backdrop-blur-sm overflow-y-auto"
      onClick={onClose}
    >
      <div
        className="relative bg-[#FFFCF8] rounded-t-3xl sm:rounded-3xl border border-[#EDE3D8] w-full max-w-lg my-0 sm:my-8 shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal header */}

        <div className="bg-[#F8EDE2] px-6 py-5 border-b border-[#EDE3D8]">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[10px] uppercase tracking-widest text-[#A66A4E] font-semibold">
                Client profile
              </p>

              <h2 className="text-lg font-bold text-[#684936] mt-1">
                Client details
              </h2>
            </div>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-[#92715C] hover:bg-white/70 transition-colors"
              aria-label="Close"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* Modal content */}

        <div className="p-6 space-y-5">
          {/* Client identity */}

          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-[#F8E4D3] border border-[#EFC9AE] flex items-center justify-center text-[#A66A4E] text-lg font-bold">
              {initials(client.name) || "?"}
            </div>

            <div className="min-w-0">
              <h3 className="text-lg font-bold text-[#684936] truncate">
                {client.name}
              </h3>

              <p className="text-xs text-[#92715C] mt-1">
                Client since {formatDate(client.createdAt)}
              </p>
            </div>
          </div>

          {/* Contact information */}

          <div className="bg-white border border-[#EDE3D8] rounded-2xl p-4 space-y-3">
            <p className="text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold mb-2">
              Contact information
            </p>

            {client.email && (
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 rounded-lg bg-[#F9E7DA]">
                  <EnvelopeIcon className="h-4 w-4 text-[#A66A4E]" />
                </div>

                <span className="text-[#684936] break-all">
                  {client.email}
                </span>
              </div>
            )}

            {client.phone && (
              <div className="flex items-center gap-3 text-sm">
                <div className="p-2 rounded-lg bg-[#E7EFE2]">
                  <PhoneIcon className="h-4 w-4 text-[#627B57]" />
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
            <p className="text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold mb-3">
              Client activity
            </p>

            <div className="grid grid-cols-3 gap-2 sm:gap-3">
              <div className="bg-[#F8E4D3] border border-[#EFC9AE] rounded-xl p-3 text-center">
                <CalendarIcon className="h-4 w-4 text-[#A66A4E] mx-auto mb-2" />

                <p className="text-lg font-bold text-[#684936]">
                  {client.totalBookings}
                </p>

                <p className="text-[9px] uppercase tracking-wider text-[#92715C] mt-1">
                  Bookings
                </p>
              </div>

              <div className="bg-[#E8EBDD] border border-[#CFD9C5] rounded-xl p-3 text-center">
                <CurrencyPoundIcon className="h-4 w-4 text-[#627B57] mx-auto mb-2" />

                <p className="text-sm sm:text-base font-bold text-[#45533D] break-all">
                  {formatCurrency(client.totalSpent)}
                </p>

                <p className="text-[9px] uppercase tracking-wider text-[#78846E] mt-1">
                  Total spent
                </p>
              </div>

              <div className="bg-[#F6E7C5] border border-[#E9D5A8] rounded-xl p-3 text-center">
                <CalendarIcon className="h-4 w-4 text-[#9A742F] mx-auto mb-2" />

                <p className="text-xs font-bold text-[#66502E] mt-1">
                  {formatDate(client.lastVisit)}
                </p>

                <p className="text-[9px] uppercase tracking-wider text-[#917B56] mt-2">
                  Last visit
                </p>
              </div>
            </div>
          </div>

          {/* Client notes */}

          {client.notes && (
            <div className="bg-[#EEF2F2] border border-[#D1DCDD] rounded-2xl p-4">
              <p className="text-[10px] uppercase tracking-wider text-[#607A7E] font-semibold mb-2">
                Client notes
              </p>

              <p className="text-sm text-[#43585C] leading-relaxed whitespace-pre-wrap">
                {client.notes}
              </p>
            </div>
          )}

          {/* Close button */}

          <button
            onClick={onClose}
            className="w-full py-3 rounded-xl bg-[#684936] text-white text-sm font-semibold hover:bg-[#523928] transition-colors"
          >
            Close profile
          </button>
        </div>
      </div>
    </div>
  );
}
