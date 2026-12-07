
"use client";

import { useState, useEffect, useMemo } from "react";
import {
  CurrencyPoundIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  CalendarIcon,
  ChartBarIcon,
  XMarkIcon,
  ExclamationTriangleIcon,
  ReceiptPercentIcon,
  ChevronRightIcon,
  BanknotesIcon,
  ScissorsIcon,
} from "@heroicons/react/24/outline";

import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

/* ------------------------------------------------------------------ */
/* Types                                                              */
/* ------------------------------------------------------------------ */

interface RevenuePoint {
  date: string;
  revenue: number;
  bookings: number;
}

interface ServiceRevenue {
  name: string;
  revenue: number;
  bookings: number;
}

interface RevenueSummary {
  totalRevenue: number;
  totalGross: number;
  totalCommission: number;
  totalBookings: number;
  avgOrderValue: number;
  change: number;
}

interface RevenueResponse {
  summary: RevenueSummary;
  daily: RevenuePoint[];
  topServices: ServiceRevenue[];
}

type RangeKey = "7d" | "30d" | "90d" | "12m";

const RANGE_OPTIONS: { value: RangeKey; label: string }[] = [
  { value: "7d", label: "Last 7 days" },
  { value: "30d", label: "Last 30 days" },
  { value: "90d", label: "Last 90 days" },
  { value: "12m", label: "Last 12 months" },
];

/* ------------------------------------------------------------------ */
/* Pastel palette                                                     */
/* ------------------------------------------------------------------ */

const REVENUE_COLORS = [
  "#C58C68",
  "#91A586",
  "#D2AD65",
  "#91A9AC",
  "#B99A83",
  "#A8B99D",
];

const SERVICE_THEMES = [
  {
    background: "bg-[#F8E4D3]",
    border: "border-[#EFC9AE]",
    text: "text-[#684936]",
    muted: "text-[#92715C]",
    accent: "bg-[#C58C68]",
    soft: "bg-[#FBEDE3]",
  },
  {
    background: "bg-[#E8EBDD]",
    border: "border-[#CFD9C5]",
    text: "text-[#45533D]",
    muted: "text-[#78846E]",
    accent: "bg-[#91A586]",
    soft: "bg-[#F1F4EC]",
  },
  {
    background: "bg-[#F6E7C5]",
    border: "border-[#E9D5A8]",
    text: "text-[#66502E]",
    muted: "text-[#917B56]",
    accent: "bg-[#D2AD65]",
    soft: "bg-[#FBF2DF]",
  },
  {
    background: "bg-[#E5E9E9]",
    border: "border-[#C9D4D5]",
    text: "text-[#43585C]",
    muted: "text-[#74878A]",
    accent: "bg-[#91A9AC]",
    soft: "bg-[#EEF2F2]",
  },
];

/* ------------------------------------------------------------------ */
/* Helpers                                                            */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(amount);

const formatCurrencyFull = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const formatShortDate = (iso: string, range: RangeKey) => {
  const d = new Date(iso);

  if (isNaN(d.getTime())) return "—";

  if (range === "12m") {
    return d.toLocaleDateString("en-GB", {
      month: "short",
      year: "2-digit",
    });
  }

  return d.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
  });
};

/* ------------------------------------------------------------------ */
/* Page                                                               */
/* ------------------------------------------------------------------ */

export default function RevenuePage() {
  const [data, setData] = useState<RevenueResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [range, setRange] = useState<RangeKey>("30d");

  /* ---------- Load revenue ---------- */

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      setError(null);

      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          setError("You are not signed in.");
          setLoading(false);
          return;
        }

        const res = await fetch(`/api/auth/revenue?range=${range}`, {
          headers: { Authorization: `Bearer ${token}` },
          cache: "no-store",
        });

        if (res.status === 401 || res.status === 403) {
          setError("Your session expired. Please sign in again.");
          setLoading(false);
          return;
        }

        if (!res.ok) {
          throw new Error(`Failed to load revenue (${res.status})`);
        }

        const json = await res.json();
        const payload = json.data || json;
        const s = payload.summary || {};

        const summary: RevenueSummary = {
          totalRevenue: Number(s.totalRevenue ?? payload.totalRevenue ?? 0),
          totalGross: Number(s.totalGross ?? payload.totalGross ?? 0),
          totalCommission: Number(s.totalCommission ?? payload.totalCommission ?? 0),
          totalBookings: Number(s.totalBookings ?? payload.totalBookings ?? 0),
          avgOrderValue: Number(s.avgOrderValue ?? payload.avgOrderValue ?? 0),
          change: Number(s.change ?? payload.change ?? 0),
        };

        setData({
          summary,
          daily: (payload.daily || []).map((d: { date: string; revenue: number | string; bookings: number | string }) => ({
            date: d.date,
            revenue: Number(d.revenue) || 0,
            bookings: Number(d.bookings) || 0,
          })),
          topServices: (payload.topServices || []).map((x: { name?: string; serviceName?: string; revenue: number | string; bookings: number | string }) => ({
            name: x.name || x.serviceName || "Unknown",
            revenue: Number(x.revenue) || 0,
            bookings: Number(x.bookings) || 0,
          })),
        });
      } catch (err) {
        console.error("Error loading revenue:", err);
        setError(
          err instanceof Error ? err.message : "Failed to load revenue"
        );
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    load();
  }, [range]);

  /* ---------- Session expiry ---------- */

  useEffect(() => {
    const handler = () => setError(null);

    window.addEventListener("session-expiring", handler);

    return () => window.removeEventListener("session-expiring", handler);
  }, []);

  /* ---------- Derived data ---------- */

  const chartData = useMemo(() => {
    if (!data) return [];

    return data.daily.map((d) => ({
      ...d,
      label: formatShortDate(d.date, range),
    }));
  }, [data, range]);

  const totalBookings = data?.summary.totalBookings ?? 0;
  const netRevenue = data?.summary.totalRevenue ?? 0;
  const grossRevenue = data?.summary.totalGross ?? 0;
  const totalCommission = data?.summary.totalCommission ?? 0;
  const avgOrder = data?.summary.avgOrderValue ?? 0;
  const change = data?.summary.change ?? 0;

  const rangeLabel =
    RANGE_OPTIONS.find((r) => r.value === range)?.label ?? "Last 30 days";

  /* ---------------------------------------------------------------- */
  /* Render                                                           */
  /* ---------------------------------------------------------------- */

  return (
    <>
      {/* Page heading */}

      <div className="mb-7">
        <div className="flex items-center gap-2 text-xs text-[#A58A72] mb-2">
          <BanknotesIcon className="h-4 w-4" />
          <span>Salon management</span>
          <ChevronRightIcon className="h-3 w-3" />
          <span className="text-[#805C46]">Revenue</span>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-end sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-[#684936]">
              Revenue
            </h1>

            <p className="text-[#92715C] text-sm mt-1">
              Understand your salon&apos;s earnings and financial performance.
            </p>
          </div>

          <select
            value={range}
            onChange={(e) => setRange(e.target.value as RangeKey)}
            className="bg-white border border-[#EDE3D8] rounded-xl px-4 py-3 text-sm text-[#684936] focus:outline-none focus:border-[#C9A783] shadow-sm"
          >
            {RANGE_OPTIONS.map((opt) => (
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

      {/* Error */}

      {error && (
        <div className="mb-5 p-4 rounded-xl bg-[#FBF2DF] border border-[#E9D5A8] flex items-center gap-3">
          <ExclamationTriangleIcon className="h-5 w-5 text-[#9A742F] flex-shrink-0" />

          <p className="text-[#80612C] text-sm flex-1">
            {error}
          </p>

          <button
            onClick={() => setError(null)}
            className="text-[#9A742F] hover:text-[#66502E]"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="h-5 w-5" />
          </button>
        </div>
      )}

      {/* Summary cards */}

      <div className="grid grid-cols-2 xl:grid-cols-4 gap-3 md:gap-4 mb-6">
        <SummaryCard
          label="Booking allocations"
          value={formatCurrency(netRevenue)}
          icon={CurrencyPoundIcon}
          theme="peach"
          trend={change}
        />

        <SummaryCard
          label="Gross revenue"
          value={formatCurrency(grossRevenue)}
          icon={BanknotesIcon}
          theme="sage"
        />

        <SummaryCard
          label="Recorded commission"
          value={formatCurrency(totalCommission)}
          icon={ReceiptPercentIcon}
          theme="gold"
        />

        <SummaryCard
          label="Total bookings"
          value={totalBookings.toString()}
          icon={CalendarIcon}
          theme="blue"
        />
      </div>

      {/* Revenue explanation */}

      {grossRevenue > 0 && (
        <div className="mb-6 bg-white rounded-xl border border-[#EDE3D8] px-4 py-3 flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 shadow-sm">
          <div className="flex items-center gap-2">
            <div className="p-2 rounded-lg bg-[#F8E4D3]">
              <ReceiptPercentIcon className="h-4 w-4 text-[#A66A4E]" />
            </div>

            <p className="text-xs font-semibold text-[#684936]">
              Revenue breakdown
            </p>
          </div>

          <p className="text-xs text-[#92715C] flex-1">
            Booking allocations reflect recorded amounts after commission. Settlement and refund amounts are unavailable.
          </p>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs">
            <span className="text-[#A66A4E] font-semibold">
              Allocated: {formatCurrencyFull(netRevenue)}
            </span>

            <span className="text-[#627B57] font-semibold">
              Gross: {formatCurrencyFull(grossRevenue)}
            </span>

            <span className="text-[#9A742F] font-semibold">
              Fee: {formatCurrencyFull(totalCommission)}
            </span>
          </div>
        </div>
      )}

      {/* Average order value */}

      <div className="mb-6 grid grid-cols-1 sm:grid-cols-2 gap-3">
        <div className="bg-[#F8E4D3] border border-[#EFC9AE] rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-[#FBEDE3]">
            <CurrencyPoundIcon className="h-5 w-5 text-[#A66A4E]" />
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#92715C] font-semibold">
              Average net per booking
            </p>

            <p className="text-xl font-bold text-[#684936] mt-1">
              {formatCurrencyFull(avgOrder)}
            </p>
          </div>
        </div>

        <div className="bg-[#E8EBDD] border border-[#CFD9C5] rounded-2xl p-4 flex items-center gap-4">
          <div className="p-3 rounded-xl bg-[#F1F4EC]">
            {change >= 0 ? (
              <ArrowTrendingUpIcon className="h-5 w-5 text-[#627B57]" />
            ) : (
              <ArrowTrendingDownIcon className="h-5 w-5 text-[#A66A4E]" />
            )}
          </div>

          <div>
            <p className="text-[10px] uppercase tracking-wider text-[#78846E] font-semibold">
              Revenue change
            </p>

            <p
              className={`text-xl font-bold mt-1 ${
                change >= 0 ? "text-[#45533D]" : "text-[#A66A4E]"
              }`}
            >
              {change > 0 ? "+" : ""}
              {change.toFixed(1)}%
            </p>
          </div>
        </div>
      </div>

      {/* Revenue trend chart */}

      <section className="bg-white rounded-2xl border border-[#EDE3D8] p-4 md:p-6 mb-6 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-6">
          <div>
            <h2 className="text-base font-bold text-[#684936]">
              Revenue over time
            </h2>

            <p className="text-xs text-[#A58A72] mt-1">
              Your net earnings throughout {rangeLabel.toLowerCase()}.
            </p>
          </div>

          <span className="px-3 py-1.5 rounded-lg bg-[#F8E4D3] text-[#80543D] text-xs font-semibold">
            {rangeLabel}
          </span>
        </div>

        {loading ? (
          <div className="h-[280px] rounded-xl bg-[#F5EFE8] animate-pulse" />
        ) : chartData.length === 0 ? (
          <EmptyChartState message="No revenue recorded for this period." />
        ) : (
          <div style={{ width: "100%", height: 280 }}>
            <ResponsiveContainer>
              <AreaChart
                data={chartData}
                margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="revenueGradient"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#C58C68" stopOpacity={0.35} />
                    <stop offset="100%" stopColor="#C58C68" stopOpacity={0.02} />
                  </linearGradient>
                </defs>

                <CartesianGrid
                  strokeDasharray="3 3"
                  stroke="#EEE5DB"
                  vertical={false}
                />

                <XAxis
                  dataKey="label"
                  tick={{ fill: "#A58A72", fontSize: 11 }}
                  tickLine={false}
                  axisLine={{ stroke: "#EDE3D8" }}
                />

                <YAxis
                  tick={{ fill: "#A58A72", fontSize: 11 }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `£${v}`}
                />

                <Tooltip
                  content={<ChartTooltip />}
                  cursor={{ stroke: "#D9BDA4", strokeDasharray: "4 4" }}
                />

                <Area
                  type="monotone"
                  dataKey="revenue"
                  stroke="#B77D59"
                  strokeWidth={3}
                  fill="url(#revenueGradient)"
                  activeDot={{
                    r: 5,
                    fill: "#B77D59",
                    stroke: "#FFF8F3",
                    strokeWidth: 2,
                  }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>

      {/* Bookings and service revenue charts */}

      <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 mb-6">
        {/* Bookings chart */}

        <section className="bg-white rounded-2xl border border-[#EDE3D8] p-4 md:p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-bold text-[#684936]">
              Booking activity
            </h2>

            <p className="text-xs text-[#A58A72] mt-1">
              Number of bookings over time.
            </p>
          </div>

          {loading ? (
            <div className="h-[240px] rounded-xl bg-[#F5EFE8] animate-pulse" />
          ) : chartData.length === 0 ? (
            <EmptyChartState message="No bookings in this period." />
          ) : (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <BarChart
                  data={chartData}
                  margin={{ top: 10, right: 10, left: -10, bottom: 0 }}
                >
                  <defs>
                    <linearGradient
                      id="bookingGradient"
                      x1="0"
                      y1="0"
                      x2="0"
                      y2="1"
                    >
                      <stop offset="0%" stopColor="#91A586" stopOpacity={1} />
                      <stop offset="100%" stopColor="#91A586" stopOpacity={0.55} />
                    </linearGradient>
                  </defs>

                  <CartesianGrid
                    strokeDasharray="3 3"
                    stroke="#EEE5DB"
                    vertical={false}
                  />

                  <XAxis
                    dataKey="label"
                    tick={{ fill: "#A58A72", fontSize: 11 }}
                    tickLine={false}
                    axisLine={{ stroke: "#EDE3D8" }}
                  />

                  <YAxis
                    tick={{ fill: "#A58A72", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    allowDecimals={false}
                  />

                  <Tooltip
                    content={<ChartTooltip valueKey="bookings" />}
                  />

                  <Bar
                    dataKey="bookings"
                    fill="url(#bookingGradient)"
                    radius={[7, 7, 0, 0]}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>

        {/* Service pie chart */}

        <section className="bg-white rounded-2xl border border-[#EDE3D8] p-4 md:p-6 shadow-sm">
          <div className="mb-5">
            <h2 className="text-base font-bold text-[#684936]">
              Top services
            </h2>

            <p className="text-xs text-[#A58A72] mt-1">
              Services ranked by net revenue.
            </p>
          </div>

          {loading ? (
            <div className="h-[240px] rounded-xl bg-[#F5EFE8] animate-pulse" />
          ) : !data || data.topServices.length === 0 ? (
            <EmptyChartState message="No service data yet." />
          ) : (
            <div style={{ width: "100%", height: 240 }}>
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={data.topServices}
                    dataKey="revenue"
                    nameKey="name"
                    cx="50%"
                    cy="45%"
                    innerRadius={52}
                    outerRadius={85}
                    paddingAngle={3}
                    stroke="#FFFFFF"
                    strokeWidth={3}
                  >
                    {data.topServices.map((_, i) => (
                      <Cell
                        key={i}
                        fill={REVENUE_COLORS[i % REVENUE_COLORS.length]}
                      />
                    ))}
                  </Pie>

                  <Tooltip
                    content={<ChartTooltip valueKey="revenue" isPie />}
                  />

                  <Legend
                    verticalAlign="bottom"
                    height={36}
                    iconType="circle"
                    formatter={(value: string) => (
                      <span style={{ color: "#92715C", fontSize: 11 }}>
                        {value}
                      </span>
                    )}
                  />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </section>
      </div>

      {/* Service performance cards */}

      {data && data.topServices.length > 0 && (
        <section className="mb-6">
          <div className="mb-4">
            <h2 className="text-base font-bold text-[#684936]">
              Service performance
            </h2>

            <p className="text-xs text-[#A58A72] mt-1">
              A closer look at your best-performing services.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3">
            {data.topServices.slice(0, 4).map((service, index) => {
              const theme = SERVICE_THEMES[index % SERVICE_THEMES.length];

              const share =
                netRevenue > 0
                  ? (service.revenue / netRevenue) * 100
                  : 0;

              return (
                <div
                  key={`${service.name}-${index}`}
                  className={`${theme.background} border ${theme.border} rounded-2xl p-4 shadow-sm`}
                >
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className={`p-2.5 rounded-xl ${theme.soft}`}>
                      <ScissorsIcon className={`h-5 w-5 ${theme.text}`} />
                    </div>

                    <span
                      className={`text-[10px] font-semibold ${theme.muted}`}
                    >
                      #{index + 1}
                    </span>
                  </div>

                  <h3 className={`text-sm font-bold ${theme.text} truncate`}>
                    {service.name}
                  </h3>

                  <p className={`text-xl font-bold ${theme.text} mt-2`}>
                    {formatCurrency(service.revenue)}
                  </p>

                  <div className="flex justify-between items-center mt-3 mb-2">
                    <span className={`text-[10px] ${theme.muted}`}>
                      {service.bookings} bookings
                    </span>

                    <span className={`text-[10px] font-semibold ${theme.text}`}>
                      {share.toFixed(1)}%
                    </span>
                  </div>

                  <div className={`h-1.5 rounded-full ${theme.soft} overflow-hidden`}>
                    <div
                      className={`h-full rounded-full ${theme.accent}`}
                      style={{ width: `${Math.min(100, Math.max(0, share))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* Service breakdown table */}

      {data && data.topServices.length > 0 && (
        <section className="bg-white rounded-2xl border border-[#EDE3D8] overflow-hidden shadow-sm">
          <div className="p-5 border-b border-[#EDE3D8]">
            <h2 className="text-base font-bold text-[#684936]">
              Service revenue breakdown
            </h2>

            <p className="text-xs text-[#A58A72] mt-1">
              Detailed revenue and booking contribution by service.
            </p>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-[#FBF8F4]">
                  <th className="text-left text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold px-5 py-4">
                    Service
                  </th>

                  <th className="text-right text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold px-5 py-4">
                    Bookings
                  </th>

                  <th className="text-right text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold px-5 py-4">
                    Net revenue
                  </th>

                  <th className="text-right text-[10px] uppercase tracking-wider text-[#A58A72] font-semibold px-5 py-4">
                    Revenue share
                  </th>
                </tr>
              </thead>

              <tbody>
                {data.topServices.map((service, i) => {
                  const share =
                    netRevenue > 0
                      ? (service.revenue / netRevenue) * 100
                      : 0;

                  return (
                    <tr
                      key={`${service.name}-${i}`}
                      className="border-t border-[#F0E8DF] hover:bg-[#FFFCF8] transition-colors"
                    >
                      <td className="px-5 py-4">
                        <div className="flex items-center gap-3">
                          <div
                            className="w-3 h-3 rounded-full flex-shrink-0"
                            style={{
                              backgroundColor:
                                REVENUE_COLORS[i % REVENUE_COLORS.length],
                            }}
                          />

                          <span className="text-sm font-semibold text-[#684936]">
                            {service.name}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4 text-right text-sm text-[#92715C]">
                        {service.bookings}
                      </td>

                      <td className="px-5 py-4 text-right text-sm font-bold text-[#684936]">
                        {formatCurrencyFull(service.revenue)}
                      </td>

                      <td className="px-5 py-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <span className="text-sm text-[#92715C]">
                            {share.toFixed(1)}%
                          </span>

                          <div className="hidden sm:block w-16 h-1.5 rounded-full bg-[#F0E8DF] overflow-hidden">
                            <div
                              className="h-full rounded-full"
                              style={{
                                width: `${Math.min(100, Math.max(0, share))}%`,
                                backgroundColor:
                                  REVENUE_COLORS[i % REVENUE_COLORS.length],
                              }}
                            />
                          </div>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Summary card                                                       */
/* ------------------------------------------------------------------ */

function SummaryCard({
  label,
  value,
  icon: Icon,
  theme,
  trend,
}: {
  label: string;
  value: string;
  icon: React.ElementType;
  theme: "peach" | "sage" | "gold" | "blue";
  trend?: number;
}) {
  const themes = {
    peach: {
      background: "bg-[#F8E4D3]",
      border: "border-[#EFC9AE]",
      icon: "bg-[#F9E7DA] text-[#A66A4E]",
      text: "text-[#684936]",
      muted: "text-[#92715C]",
    },
    sage: {
      background: "bg-[#E8EBDD]",
      border: "border-[#CFD9C5]",
      icon: "bg-[#E7EFE2] text-[#627B57]",
      text: "text-[#45533D]",
      muted: "text-[#78846E]",
    },
    gold: {
      background: "bg-[#F6E7C5]",
      border: "border-[#E9D5A8]",
      icon: "bg-[#F8EDDA] text-[#9A742F]",
      text: "text-[#66502E]",
      muted: "text-[#917B56]",
    },
    blue: {
      background: "bg-[#E5E9E9]",
      border: "border-[#C9D4D5]",
      icon: "bg-[#E9EFEF] text-[#607A7E]",
      text: "text-[#43585C]",
      muted: "text-[#74878A]",
    },
  };

  const t = themes[theme];

  return (
    <div
      className={`${t.background} border ${t.border} rounded-2xl p-4 shadow-sm hover:shadow-md transition-all`}
    >
      <div className="flex items-center justify-between gap-2 mb-3">
        <div className={`p-2.5 rounded-xl ${t.icon}`}>
          <Icon className="h-5 w-5" />
        </div>

        {typeof trend === "number" && (
          <span
            className={`text-[10px] font-bold flex items-center gap-1 ${
              trend >= 0 ? "text-[#627B57]" : "text-[#A66A4E]"
            }`}
          >
            {trend >= 0 ? (
              <ArrowTrendingUpIcon className="h-3.5 w-3.5" />
            ) : (
              <ArrowTrendingDownIcon className="h-3.5 w-3.5" />
            )}

            {trend > 0 ? "+" : ""}
            {trend.toFixed(1)}%
          </span>
        )}
      </div>

      <p className={`text-xl md:text-2xl font-bold ${t.text} break-words`}>
        {value}
      </p>

      <p className={`text-[10px] font-semibold uppercase tracking-wider ${t.muted} mt-1`}>
        {label}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Chart tooltip                                                      */
/* ------------------------------------------------------------------ */

function ChartTooltip({
  active,
  payload,
  label,
  valueKey = "revenue",
  isPie,
}: { active?: boolean; label?: string; payload?: { name?: string; value?: number; payload?: { name?: string } }[]; valueKey?: string; isPie?: boolean }) {
  if (!active || !payload || payload.length === 0) return null;

  const item = payload[0];
  const raw = item?.payload ?? item;
  const value = item?.value ?? 0;

  return (
    <div className="bg-white rounded-xl border border-[#EDE3D8] px-4 py-3 shadow-lg">
      {!isPie && label && (
        <p className="text-[10px] uppercase tracking-wider text-[#A58A72] mb-1">
          {label}
        </p>
      )}

      {isPie && raw?.name && (
        <p className="text-xs font-semibold text-[#684936] mb-1">
          {raw.name}
        </p>
      )}

      <p className="text-sm font-bold text-[#A66A4E]">
        {valueKey === "revenue"
          ? formatCurrencyFull(value)
          : `${value} booking${value !== 1 ? "s" : ""}`}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Empty chart state                                                  */
/* ------------------------------------------------------------------ */

function EmptyChartState({ message }: { message: string }) {
  return (
    <div className="h-[240px] flex flex-col items-center justify-center text-center">
      <div className="p-4 rounded-2xl bg-[#F8E4D3] border border-[#EFC9AE] mb-3">
        <ChartBarIcon className="h-8 w-8 text-[#A66A4E]" />
      </div>

      <p className="text-[#92715C] text-sm">
        {message}
      </p>
    </div>
  );
}
