
"use client";

import { PlanChange, ScheduledPlan } from "./PlanChange";
import { requestSalonChange, type Change } from "../../lib/requestSalonChange";
import { useHydrated } from "@/lib/useHydrated";

import { useState, useEffect, useCallback, useRef } from "react";
import {
  CreditCardIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  XMarkIcon,
  SparklesIcon,
  ChartBarIcon,
  ArrowUpIcon,
  LockClosedIcon,
  DocumentTextIcon,
  CalendarDaysIcon,
  ShieldCheckIcon,
  ReceiptPercentIcon,
  ArrowDownTrayIcon,
  ClockIcon,
} from "@heroicons/react/24/outline";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

/* ------------------------------------------------------------------ */
/* Stripe                                                              */
/* ------------------------------------------------------------------ */

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type BillingCycle = "monthly" | "yearly";

interface Plan {
  id: number;
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  trialDays: number;
  maxBookingsPerMonth: number;
  maxServices: number;
  onlineBooking: boolean;
  analytics: boolean;
  prioritySupport: boolean;
  customBranding: boolean;
  popular: boolean;
  active: boolean;
}

interface Subscription {
  id: string;
  planId: number;
  planName: string;
  planCode: string;
  status: "ACTIVE" | "CANCELLED" | "PAST_DUE" | "TRIALING" | "EXPIRED";
  currentPeriodStart: string;
  currentPeriodEnd: string;
  cancelAtPeriodEnd: boolean;
  amount: number;
  billingCycle: "MONTHLY" | "YEARLY";
  daysRemaining?: number;
}

interface Usage {
  bookingsThisMonth: number;
  bookingsLimit: number;
  servicesCount: number;
  servicesLimit: number;
}

interface Invoice {
  id: string;
  date: string;
  amount: number;
  status: "PAID" | "OPEN" | "VOID" | "UNCOLLECTIBLE";
  invoiceUrl?: string | null;
  number?: string | null;
  periodStart: string | null;
  periodEnd: string | null;
}

interface RawSalon {
  id?: number;
  name?: string;
  status?: string;
  onboardingStep?: string;
  selectedPlanId?: number;
  subscriptionStartDate?: string | null;
  subscriptionEndDate?: string | null;
  SubscriptionStartDate?: string | null;
  SubscriptionEndDate?: string | null;
}

interface CheckoutState {
  plan: Plan;
  cycle: BillingCycle;
  clientSecret: string;
  sessionId: string | null;
}

/* ------------------------------------------------------------------ */
/* Helpers                                                             */
/* ------------------------------------------------------------------ */

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
  }).format(amount);

const formatDate = (iso: string | null | undefined) => {
  if (!iso) return "—";

  const date = new Date(iso);

  if (isNaN(date.getTime())) return "—";

  return date.toLocaleDateString("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
};

const daysUntil = (iso: string | null | undefined) => {
  if (!iso) return 0;

  const date = new Date(iso);

  if (isNaN(date.getTime())) return 0;

  return Math.max(
    0,
    Math.ceil((date.getTime() - Date.now()) / 86_400_000)
  );
};

const planNameFromId = (id: number) => "Plan #" + id;

const pickSubStart = (salon: RawSalon): string | null =>
  salon.subscriptionStartDate ?? salon.SubscriptionStartDate ?? null;

const pickSubEnd = (salon: RawSalon): string | null =>
  salon.subscriptionEndDate ?? salon.SubscriptionEndDate ?? null;

const planPrice = (plan: Plan, cycle: BillingCycle): number =>
  cycle === "yearly" ? plan.yearlyPrice : plan.monthlyPrice;

const notifyPlanChanged = () => {
  if (typeof window !== "undefined") {
    window.dispatchEvent(new Event("plan-changed"));
  }
};

const getPlanSelectability = ({
  plan,
  currentPlan,
  subscription,
}: {
  plan: Plan;
  currentPlan?: Plan;
  subscription: Subscription | null;
}): { selectable: boolean; reason?: string } => {
  if (currentPlan && plan.id === currentPlan.id) {
    return { selectable: false, reason: "Current plan" };
  }

  const isFree = plan.monthlyPrice === 0;
  const isCurrentPaid = (currentPlan?.monthlyPrice ?? 0) > 0;

  if (isFree) {
    if (isCurrentPaid) {
      return {
        selectable: false,
        reason: "The free plan is unavailable while you're on a paid plan.",
      };
    }

    if (subscription?.currentPeriodStart) {
      return {
        selectable: false,
        reason: "You've already used your free trial.",
      };
    }
  }

  return { selectable: true };
};

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function SubscriptionPage() {
  const [subscription, setSubscription] = useState<Subscription | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [usage, setUsage] = useState<Usage | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [showCancelModal, setShowCancelModal] = useState(false);
  const [showUpgradeModal, setShowUpgradeModal] = useState<Plan | null>(null);

  const [billingCycle, setBillingCycle] =
    useState<BillingCycle>("monthly");

  const [paidFlow, setPaidFlow] = useState<{change: Change; headers: Headers} | null>(null);
  const [savingChange, setSavingChange] = useState(false);
  const [checkout, setCheckout] = useState<CheckoutState | null>(null);

  /* ---------- Load subscription data ---------- */

  const loadAll = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        setError("Your session could not be found. Please sign in again.");
        return;
      }

      let loadedPlans: Plan[] = [];

      try {
        const plansRes = await fetch("/api/auth/subscription/plan", {
          cache: "no-store",
        });

        if (plansRes.ok) {
          const json = await plansRes.json();
          const raw = Array.isArray(json)
            ? json
            : json.data || json.plans || [];

          loadedPlans = raw;
          setPlans(raw);
        }
      } catch (err) {
        console.warn("Failed to load plans:", err);
      }

      try {
        const onboardingRes = await fetch(
          "/api/auth/business/salons/onboarding",
          {
            headers: { Authorization: `Bearer ${token}` },
            cache: "no-store",
          }
        );

        if (onboardingRes.ok) {
          const onboarding = await onboardingRes.json();
          const salonId = onboarding.salonId || onboarding.id;

          if (salonId) {
            const salonRes = await fetch(
              `/api/auth/business/salons/${salonId}`,
              {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
              }
            );

            if (salonRes.ok) {
              const data = await salonRes.json();
              const salon: RawSalon = data.data || data;

              const subStart = pickSubStart(salon);
              const billing = await fetch("/api/auth/subscription/cancel", {
                headers: { Authorization: `Bearer ${token}` },
                cache: "no-store",
              }).then(async (response) => response.ok ? await response.json() as {
                paidUntil: string | null;
                cancelAtPeriodEnd: boolean;
              } : null).catch(() => null);
              const subEnd = billing?.paidUntil ?? pickSubEnd(salon);
              const planId = salon.selectedPlanId ?? 1;

              const currentPlan = loadedPlans.find(
                (plan) => plan.id === planId
              );

              const isActive = [
                "APPROVED",
                "ACTIVE",
                "COMPLETED",
              ].includes(salon.status || "");

              const remaining = daysUntil(subEnd);

              setSubscription({
                id: `salon-${salon.id}`,
                planId,
                planName:
                  currentPlan?.name || planNameFromId(planId),
                planCode: currentPlan?.code || "",
                status: isActive ? "ACTIVE" : "PAST_DUE",
                currentPeriodStart: subStart || "",
                currentPeriodEnd: subEnd || "",
                cancelAtPeriodEnd: billing?.cancelAtPeriodEnd === true,
                amount: currentPlan?.monthlyPrice ?? 0,
                billingCycle: "MONTHLY",
                daysRemaining: subEnd ? remaining : undefined,
              });
            } else {
              setSubscription(null);
            }
          } else {
            setSubscription(null);
          }
        }
      } catch (err) {
        console.warn("Failed to load salon subscription:", err);
      }

      try {
        const usageRes = await fetch("/api/auth/subscription/usage", {
          cache: "no-store",
        });

        if (usageRes.ok) {
          const json = await usageRes.json();
          const data = json.data || json;

          if (data) setUsage(data);
        }
      } catch (err) {
        console.warn("Failed to load subscription usage:", err);
      }

    } catch (err) {
      console.error("Error loading subscription:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Failed to load subscription."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const pending = window.setTimeout(loadAll, 0);
    return () => window.clearTimeout(pending);
  }, [loadAll]);

  /* ---------- Session expiry ---------- */

  useEffect(() => {
    const handler = () => {
      setShowCancelModal(false);
      setShowUpgradeModal(null);
      setCheckout(null);
      setPaidFlow(null);
      setSavingChange(false);
      setActionLoading(null);
      setError(null);
    };

    window.addEventListener("session-expiring", handler);

    return () => {
      window.removeEventListener("session-expiring", handler);
    };
  }, []);

  /* ---------- Change plan ---------- */

  const handleUpgrade = async (
    plan: Plan,
    cycle: BillingCycle
  ) => {
    setActionLoading(`upgrade-${plan.id}`);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const res = await requestSalonChange("/api/auth/subscription/change", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
        body: JSON.stringify({
          planId: plan.id,
          billingCycle: cycle,
        }),
      }, (change, headers) => {
        setShowUpgradeModal(null);
        setPaidFlow({ change, headers });
      });
      if (res === null) return;

      const json = await res.json().catch(() => ({}));

      if (!res.ok) {
        setShowUpgradeModal(null);
        setError(json.message || "Failed to change plan.");
        return;
      }

      if (json.requiresPayment) {
        if (!json.clientSecret) {
          setShowUpgradeModal(null);
          setError(
            "Checkout could not be started. Please try again."
          );
          return;
        }

        setShowUpgradeModal(null);

        setCheckout({
          plan,
          cycle,
          clientSecret: json.clientSecret,
          sessionId: json.sessionId ?? null,
        });

        return;
      }

      await loadAll();
      setShowUpgradeModal(null);
      notifyPlanChanged();
    } catch (err) {
      setShowUpgradeModal(null);
      setError(
        err instanceof Error
          ? err.message
          : "Failed to change plan."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ---------- Verify completed checkout ---------- */

  const handleCheckoutComplete = useCallback(async () => {
    if (!checkout) return;

    const { sessionId } = checkout;

    if (!sessionId) {
      await loadAll();
      setCheckout(null);
      notifyPlanChanged();
      return;
    }

    for (let i = 0; i < 20; i++) {
      try {
        const response = await fetch(
          `/api/auth/stripe/verify/${sessionId}`,
          { headers: { Authorization: `Bearer ${localStorage.getItem("adminToken") ?? ""}` }, cache: "no-store" }
        );

        if (response.ok) {
          const data = await response.json();

          if (data.status === "SUCCESS") {
            await loadAll();
            setCheckout(null);
            notifyPlanChanged();
            return;
          }
        }
      } catch (err) {
        console.warn("Payment verification attempt failed:", err);
      }

      await new Promise((resolve) => setTimeout(resolve, 1000));
    }

    setError(
      "Payment submitted — your plan is activating. Refresh in a moment."
    );

    await loadAll();
    setCheckout(null);
    notifyPlanChanged();
  }, [checkout, loadAll]);

  /* ---------- Cancel subscription ---------- */

  const handleCancel = async () => {
    setActionLoading("cancel");
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const res = await fetch("/api/auth/subscription/cancel", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (res.status === 404) {
        setError(
          "No Stripe subscription was found."
        );
        return;
      }

      const json = await res.json();

      if (!res.ok) {
        setError(json.message || "Failed to cancel subscription.");
        return;
      }

      await loadAll();
      setShowCancelModal(false);
      notifyPlanChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to cancel."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ---------- Resume subscription ---------- */

  const handleResume = async () => {
    setActionLoading("resume");
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        throw new Error("Not authenticated");
      }

      const res = await fetch("/api/auth/subscription/resume", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        cache: "no-store",
      });

      if (res.status === 404) {
        setError(
          "Resuming a plan is not available yet. Please check back soon."
        );
        return;
      }

      const json = await res.json();

      if (!res.ok) {
        setError(json.message || "Failed to resume subscription.");
        return;
      }

      await loadAll();
      notifyPlanChanged();
    } catch (err) {
      setError(
        err instanceof Error ? err.message : "Failed to resume."
      );
    } finally {
      setActionLoading(null);
    }
  };

  /* ---------- Derived values ---------- */

  const currentPlan = plans.find(
    (plan) => plan.id === subscription?.planId
  );

  const daysRemaining = subscription?.daysRemaining ?? 0;
  const hasSubscription = Boolean(subscription?.currentPeriodEnd);

  const isExpired =
    hasSubscription && daysRemaining <= 0;

  const isExpiringSoon =
    hasSubscription &&
    daysRemaining > 0 &&
    daysRemaining <= 7;

  const isCancellationScheduled =
    Boolean(subscription?.cancelAtPeriodEnd);

  const openUpgrade = () => {
    const nextPlan = plans.find(
      (plan) =>
        plan.id !== subscription?.planId &&
        plan.monthlyPrice >
          (currentPlan?.monthlyPrice ?? 0)
    );

    setShowUpgradeModal(
      nextPlan || plans.find((plan) => plan.id !== subscription?.planId) || null
    );
  };

  /* ---------- Loading ---------- */

  if (loading) {
    return (
      <div className="flex items-center justify-center py-28">
        <div className="text-center">
          <div className="h-11 w-11 rounded-full border-[3px] border-[#eadfd1] border-t-[#ad8050] animate-spin mx-auto" />
          <p className="text-sm text-[#988a7c] mt-4">
            Loading your subscription...
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto pb-10">
      {/* ------------------------------------------------------------ */}
      {/* Page heading                                                 */}
      {/* ------------------------------------------------------------ */}

      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.18em] text-[#ad8050] mb-2">
            <span className="h-px w-6 bg-[#c8a77d]" />
            Account management
          </div>

          <h1 className="text-2xl md:text-3xl font-bold tracking-tight text-[#382d25]">
            Subscription & billing
          </h1>

          <p className="text-sm text-[#918477] mt-2 max-w-xl">
            Manage your KrownBraids plan, monitor usage and keep
            your salon running smoothly.
          </p>
        </div>

        <button
          type="button"
          onClick={loadAll}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-[#e9dfd4] bg-white text-sm font-semibold text-[#695747] hover:bg-[#faf6f1] hover:border-[#d8c5af] transition-colors disabled:opacity-50"
        >
          <ArrowPathIcon className="w-4 h-4" />
          Refresh details
        </button>
      </div>

      {/* ------------------------------------------------------------ */}
      {/* Error message                                                */}
      {/* ------------------------------------------------------------ */}

      {subscription && currentPlan && currentPlan.monthlyPrice > 0 && (
        <ScheduledPlan planName={id => plans.find(p => Number(p.id) === Number(id))?.name} />
      )}

      {error && (
        <div className="mb-6 flex items-start gap-3 rounded-2xl border border-[#efd8c6] bg-[#fff8f1] p-4">
          <ExclamationTriangleIcon className="w-5 h-5 text-[#b87942] flex-shrink-0 mt-0.5" />

          <p className="text-sm text-[#805c3f] flex-1">
            {error}
          </p>

          <button
            type="button"
            onClick={() => setError(null)}
            className="text-[#a17d60] hover:text-[#674a34]"
            aria-label="Dismiss error"
          >
            <XMarkIcon className="w-5 h-5" />
          </button>
        </div>
      )}

      {/* ------------------------------------------------------------ */}
      {/* Current subscription                                         */}
      {/* ------------------------------------------------------------ */}

      {subscription && hasSubscription ? (
        <section className="relative overflow-hidden rounded-3xl border border-[#e9dfd4] bg-white shadow-[0_8px_35px_rgba(77,57,38,0.055)] mb-8">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#b99469]" />

          <div className="p-5 sm:p-7 lg:p-8">
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-6 mb-7">
              <div className="flex items-start gap-4">
                <div className="w-14 h-14 rounded-2xl bg-[#f7eee4] border border-[#eee0d0] flex items-center justify-center flex-shrink-0">
                  <CreditCardIcon className="w-7 h-7 text-[#a77b4d]" />
                </div>

                <div>
                  <p className="text-[11px] font-bold uppercase tracking-[0.15em] text-[#a18c78] mb-1">
                    Your current plan
                  </p>

                  <h2 className="text-2xl font-bold text-[#382d25]">
                    {subscription.planName}
                  </h2>

                  {currentPlan?.description && (
                    <p className="text-sm text-[#928477] mt-1">
                      {currentPlan.description}
                    </p>
                  )}

                  <div className="flex flex-wrap items-center gap-2 mt-3">
                    <StatusBadge
                      expired={isExpired}
                      expiring={isExpiringSoon}
                      cancelled={isCancellationScheduled}
                    />

                    <span className="text-xs text-[#a29589]">
                      Plan ID: {subscription.planCode || subscription.id}
                    </span>
                  </div>
                </div>
              </div>

              <div className="lg:text-right">
                <p className="text-xs text-[#a18c78] mb-1">
                  Current subscription price
                </p>

                <div className="flex items-baseline gap-1 lg:justify-end">
                  <span className="text-3xl font-bold tracking-tight text-[#382d25]">
                    {!currentPlan ? "Unavailable" : subscription.amount === 0
                      ? "Free"
                      : formatCurrency(subscription.amount)}
                  </span>

                  {subscription.amount > 0 && (
                    <span className="text-sm text-[#96897d]">
                      /{subscription.billingCycle === "YEARLY" ? "year" : "month"}
                    </span>
                  )}
                </div>

                {currentPlan && subscription.amount === 0 && (
                  <p className="text-xs text-[#988a7c] mt-1">
                    No payment required
                  </p>
                )}
              </div>
            </div>

            {/* Subscription information */}

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-7">
              <InfoTile
                icon={<CalendarDaysIcon className="w-4 h-4" />}
                label="Started"
                value={formatDate(subscription.currentPeriodStart)}
              />

              <InfoTile
                icon={<ClockIcon className="w-4 h-4" />}
                label="Renewal date"
                value={formatDate(subscription.currentPeriodEnd)}
              />

              <InfoTile
                icon={<ChartBarIcon className="w-4 h-4" />}
                label="Days remaining"
                value={`${daysRemaining} days`}
                emphasis={isExpired ? "danger" : isExpiringSoon ? "warning" : "normal"}
              />

              <InfoTile
                icon={<ShieldCheckIcon className="w-4 h-4" />}
                label="Billing cycle"
                value={
                  subscription.billingCycle === "YEARLY"
                    ? "Annual"
                    : "Monthly"
                }
              />
            </div>

            {/* Cancellation / expiry notices */}

            {isCancellationScheduled && (
              <Notice
                tone="warning"
                text={`Your subscription is scheduled to end on ${formatDate(
                  subscription.currentPeriodEnd
                )}. You can resume it before that date.`}
              />
            )}

            {!isCancellationScheduled && isExpiringSoon && (
              <Notice
                tone="warning"
                text={`Your plan expires in ${daysRemaining} ${
                  daysRemaining === 1 ? "day" : "days"
                }. Renew before ${formatDate(
                  subscription.currentPeriodEnd
                )} to keep your salon active.`}
              />
            )}

            {isExpired && (
              <Notice
                tone="danger"
                text={`Your plan expired on ${formatDate(
                  subscription.currentPeriodEnd
                )}. Choose a plan below to restore your subscription.`}
              />
            )}

            {/* Actions */}

            <div className="flex flex-col sm:flex-row flex-wrap gap-3 mt-6">
              <button
                type="button"
                onClick={openUpgrade}
                disabled={actionLoading !== null || plans.length === 0}
                className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl bg-[#a77b4d] text-white text-sm font-semibold hover:bg-[#90683f] shadow-sm shadow-[#a77b4d]/15 transition-colors disabled:opacity-50"
              >
                <ArrowUpIcon className="w-4 h-4" />
                Change plan
              </button>

              {isCancellationScheduled ? (
                <button
                  type="button"
                  onClick={handleResume}
                  disabled={actionLoading !== null}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#cddbc9] bg-[#f3f8f1] text-[#5f7b5d] text-sm font-semibold hover:bg-[#eaf2e7] transition-colors disabled:opacity-50"
                >
                  {actionLoading === "resume" ? (
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                  ) : (
                    <CheckCircleIcon className="w-4 h-4" />
                  )}
                  Resume subscription
                </button>
              ) : !isExpired ? (
                <button
                  type="button"
                  onClick={() => setShowCancelModal(true)}
                  disabled={actionLoading !== null}
                  className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl border border-[#eadfd5] bg-white text-[#8b6c58] text-sm font-semibold hover:bg-[#fbf6f1] hover:border-[#d9c7b6] transition-colors disabled:opacity-50"
                >
                  <XCircleIcon className="w-4 h-4" />
                  Cancel subscription
                </button>
              ) : null}
            </div>
          </div>
        </section>
      ) : (
        <section className="rounded-3xl border border-[#e9dfd4] bg-white shadow-[0_8px_35px_rgba(77,57,38,0.055)] mb-8 overflow-hidden">
          <div className="p-8 sm:p-12 text-center">
            <div className="w-16 h-16 mx-auto rounded-2xl bg-[#f7eee4] border border-[#eee0d0] flex items-center justify-center mb-5">
              <CreditCardIcon className="w-8 h-8 text-[#a77b4d]" />
            </div>

            <h2 className="text-xl font-bold text-[#382d25]">
              Choose your salon plan
            </h2>

            <p className="text-sm text-[#928477] max-w-md mx-auto mt-2">
              Select a subscription to start managing bookings,
              showcasing your services and growing your salon on
              KrownBraids.
            </p>

            <div className="flex items-center justify-center gap-2 mt-5 text-xs text-[#8d806f]">
              <ShieldCheckIcon className="w-4 h-4 text-[#789071]" />
              Secure payments powered by Stripe
            </div>
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ */}
      {/* Usage                                                         */}
      {/* ------------------------------------------------------------ */}

      {usage && (
        <section className="rounded-2xl border border-[#e9dfd4] bg-white p-5 sm:p-6 shadow-[0_5px_25px_rgba(77,57,38,0.035)] mb-8">
          <SectionHeader
            icon={<ChartBarIcon className="w-5 h-5" />}
            title="Usage overview"
            subtitle="Keep track of how your salon is using its plan."
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-7 mt-7">
            <UsageBar
              label="Bookings this month"
              current={usage.bookingsThisMonth}
              limit={usage.bookingsLimit}
              color="peach"
            />

            <UsageBar
              label="Active services"
              current={usage.servicesCount}
              limit={usage.servicesLimit}
              color="sage"
            />
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ */}
      {/* Available plans                                               */}
      {/* ------------------------------------------------------------ */}

      {plans.length > 0 && (
        <section className="mb-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
            <SectionHeader
              icon={<SparklesIcon className="w-5 h-5" />}
              title="Available plans"
              subtitle="Find the right features and flexibility for your salon."
            />

            <BillingCycleToggle
              value={billingCycle}
              onChange={setBillingCycle}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
            {plans.map((plan, index) => {
              const isCurrent = plan.id === subscription?.planId;

              const { selectable, reason } = getPlanSelectability({
                plan,
                currentPlan,
                subscription,
              });

              return (
                <PlanCard
                  key={plan.id}
                  plan={plan}
                  billingCycle={billingCycle}
                  isCurrent={isCurrent}
                  selectable={selectable}
                  disabledReason={reason}
                  accent={index % 3}
                  onSelect={() => {
                    if (!selectable) return;
                    setShowUpgradeModal(plan);
                  }}
                />
              );
            })}
          </div>
        </section>
      )}

      {/* ------------------------------------------------------------ */}
      {/* Billing history                                               */}
      {/* ------------------------------------------------------------ */}

      <SalonBillingHistory />

      {/* ------------------------------------------------------------ */}
      {/* Modals                                                        */}
      {/* ------------------------------------------------------------ */}

      {paidFlow && (
        <ModalShell closeDisabled={savingChange} onClose={() => {
          setPaidFlow(null);
          if (!("confirmation" in paidFlow.change)) void loadAll();
        }}>
          <PlanChange change={paidFlow.change} headers={paidFlow.headers}
            stripePromise={stripePromise}
            onBusy={setSavingChange}
            close={() => setPaidFlow(null)}
            update={change => {
              setPaidFlow({change, headers:paidFlow.headers});
              if (change.state === "APPLIED") notifyPlanChanged();
            }}
          />
        </ModalShell>
      )}

      {showUpgradeModal && !checkout && !paidFlow && (
        <ChangePlanModal
          plan={showUpgradeModal}
          currentPlan={currentPlan}
          initialCycle={billingCycle}
          loading={actionLoading === `upgrade-${showUpgradeModal.id}`}
          onConfirm={(cycle) =>
            handleUpgrade(showUpgradeModal, cycle)
          }
          onClose={() => setShowUpgradeModal(null)}
        />
      )}

      {checkout && (
        <CheckoutModal
          state={checkout}
          onComplete={handleCheckoutComplete}
          onClose={() => setCheckout(null)}
        />
      )}

      {showCancelModal && (
        <CancelModal
          loading={actionLoading === "cancel"}
          endDate={subscription?.currentPeriodEnd}
          onConfirm={handleCancel}
          onClose={() => setShowCancelModal(false)}
        />
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared UI components                                                */
/* ------------------------------------------------------------------ */

function SectionHeader({
  icon,
  title,
  subtitle,
}: {
  icon: React.ReactNode;
  title: string;
  subtitle: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="w-10 h-10 rounded-xl bg-[#f7eee4] border border-[#eee0d0] flex items-center justify-center text-[#a77b4d] flex-shrink-0">
        {icon}
      </div>

      <div>
        <h2 className="text-base font-bold text-[#44362c]">
          {title}
        </h2>

        <p className="text-xs text-[#998b7e] mt-1">
          {subtitle}
        </p>
      </div>
    </div>
  );
}

function InfoTile({
  icon,
  label,
  value,
  emphasis = "normal",
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  emphasis?: "normal" | "warning" | "danger";
}) {
  const valueColor =
    emphasis === "danger"
      ? "text-[#b75d50]"
      : emphasis === "warning"
      ? "text-[#b27b3f]"
      : "text-[#44362c]";

  return (
    <div className="rounded-xl border border-[#eee5dc] bg-[#fcfaf7] p-3.5 sm:p-4 min-w-0">
      <div className="flex items-center gap-2 text-[#a18c78] mb-2">
        {icon}
        <span className="text-[10px] uppercase tracking-[0.1em] font-bold truncate">
          {label}
        </span>
      </div>

      <p className={`text-sm font-bold ${valueColor} truncate`}>
        {value}
      </p>
    </div>
  );
}

function StatusBadge({
  expired,
  expiring,
  cancelled,
}: {
  expired: boolean;
  expiring: boolean;
  cancelled: boolean;
}) {
  if (cancelled) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff5e9] border border-[#f0dfc6] text-[#a6783f] text-xs font-semibold">
        <ClockIcon className="w-3.5 h-3.5" />
        Ending soon
      </span>
    );
  }

  if (expired) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff1ef] border border-[#f0d7d2] text-[#b45e52] text-xs font-semibold">
        <XCircleIcon className="w-3.5 h-3.5" />
        Expired
      </span>
    );
  }

  if (expiring) {
    return (
      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#fff7e9] border border-[#f0e2c4] text-[#a67b3d] text-xs font-semibold">
        <ExclamationTriangleIcon className="w-3.5 h-3.5" />
        Expiring soon
      </span>
    );
  }

  return (
    <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#eff6ed] border border-[#dce9d7] text-[#63815d] text-xs font-semibold">
      <CheckCircleIcon className="w-3.5 h-3.5" />
      Active
    </span>
  );
}

function Notice({
  tone,
  text,
}: {
  tone: "warning" | "danger";
  text: string;
}) {
  const styles =
    tone === "danger"
      ? "bg-[#fff3f1] border-[#efd9d4] text-[#a95d52]"
      : "bg-[#fff8ed] border-[#f0e2ca] text-[#98703e]";

  return (
    <div className={`flex items-start gap-2.5 rounded-xl border p-3.5 ${styles}`}>
      <ExclamationTriangleIcon className="w-4 h-4 flex-shrink-0 mt-0.5" />
      <p className="text-xs leading-relaxed">{text}</p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Billing cycle toggle                                                */
/* ------------------------------------------------------------------ */

function BillingCycleToggle({
  value,
  onChange,
}: {
  value: BillingCycle;
  onChange: (value: BillingCycle) => void;
}) {
  return (
    <div className="inline-flex items-center rounded-xl border border-[#e9dfd4] bg-white p-1">
      <button
        type="button"
        onClick={() => onChange("monthly")}
        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
          value === "monthly"
            ? "bg-[#f2e8dc] text-[#765638]"
            : "text-[#97887a] hover:text-[#59483a]"
        }`}
      >
        Monthly
      </button>

      <button
        type="button"
        onClick={() => onChange("yearly")}
        className={`px-4 py-2 rounded-lg text-xs font-semibold transition-colors ${
          value === "yearly"
            ? "bg-[#f2e8dc] text-[#765638]"
            : "text-[#97887a] hover:text-[#59483a]"
        }`}
      >
        Yearly
      </button>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Usage bar                                                           */
/* ------------------------------------------------------------------ */

function UsageBar({
  label,
  current,
  limit,
  color,
}: {
  label: string;
  current: number;
  limit: number;
  color: "peach" | "sage";
}) {
  const percentage =
    limit > 0 ? Math.min(100, (current / limit) * 100) : 0;

  const isNearLimit = percentage >= 80;
  const isAtLimit = percentage >= 100;

  const barColor = isAtLimit
    ? "bg-[#bd7568]"
    : isNearLimit
    ? "bg-[#c39a58]"
    : color === "peach"
    ? "bg-[#c18c6b]"
    : "bg-[#80977b]";

  return (
    <div>
      <div className="flex items-center justify-between gap-3 mb-2">
        <span className="text-sm font-semibold text-[#59483a]">
          {label}
        </span>

        <span className="text-xs font-semibold text-[#8f8073] tabular-nums">
          {current.toLocaleString()} /{" "}
          {limit === 0 ? "Unlimited" : limit.toLocaleString()}
        </span>
      </div>

      <div className="h-2.5 rounded-full bg-[#f1ebe4] overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-500 ${barColor}`}
          style={{ width: `${percentage}%` }}
        />
      </div>

      {isAtLimit && (
        <p className="text-[11px] text-[#b45e52] mt-2">
          Your plan limit has been reached. Consider upgrading.
        </p>
      )}

      {isNearLimit && !isAtLimit && (
        <p className="text-[11px] text-[#a67b3d] mt-2">
          You&apos;re approaching your plan limit.
        </p>
      )}

      {!isNearLimit && limit > 0 && (
        <p className="text-[11px] text-[#a29589] mt-2">
          {Math.max(0, limit - current)} remaining this month
        </p>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Plan card                                                           */
/* ------------------------------------------------------------------ */

function PlanCard({
  plan,
  billingCycle,
  isCurrent,
  selectable,
  disabledReason,
  accent,
  onSelect,
}: {
  plan: Plan;
  billingCycle: BillingCycle;
  isCurrent: boolean;
  selectable: boolean;
  disabledReason?: string;
  accent: number;
  onSelect: () => void;
}) {
  const features = [
    plan.maxBookingsPerMonth > 0 &&
      `${plan.maxBookingsPerMonth.toLocaleString()} bookings / month`,
    plan.maxServices > 0 &&
      `${plan.maxServices} active services`,
    plan.onlineBooking && "Online booking",
    plan.analytics && "Revenue analytics",
    plan.prioritySupport && "Priority support",
    plan.customBranding && "Custom branding",
  ].filter(Boolean) as string[];

  const isFree = plan.monthlyPrice === 0;
  const isDisabled = !selectable && !isCurrent;

  const price = planPrice(plan, billingCycle);

  const yearlySaving =
    plan.monthlyPrice > 0 && plan.yearlyPrice > 0
      ? Math.max(0, plan.monthlyPrice * 12 - plan.yearlyPrice)
      : 0;

  const accentStyles = [
    {
      border: "border-[#ead9c9]",
      icon: "bg-[#f8eee5] text-[#ad805e]",
      button: "bg-[#a77b5b] hover:bg-[#90684b]",
    },
    {
      border: "border-[#dce6d7]",
      icon: "bg-[#eef4eb] text-[#728a6d]",
      button: "bg-[#788f71] hover:bg-[#657c60]",
    },
    {
      border: "border-[#eadfc9]",
      icon: "bg-[#f7f1e5] text-[#a58a55]",
      button: "bg-[#a58a55] hover:bg-[#8e7444]",
    },
  ][accent % 3];

  return (
    <article
      className={`relative flex flex-col rounded-2xl border bg-white overflow-hidden transition-all duration-200 shadow-[0_4px_18px_rgba(77,57,38,0.035)] ${
        isCurrent
          ? "border-[#c6a77f] ring-1 ring-[#c6a77f]/30"
          : isDisabled
          ? "border-[#eee7df] opacity-65"
          : "border-[#e9dfd4] hover:-translate-y-1 hover:shadow-[0_12px_30px_rgba(77,57,38,0.08)] hover:border-[#d6c2ac]"
      }`}
    >
      {plan.popular && !isCurrent && !isDisabled && (
        <div className="absolute top-4 right-4 rounded-full bg-[#f6eee2] border border-[#eadcc9] text-[#987344] text-[9px] font-bold uppercase tracking-[0.12em] px-2.5 py-1">
          Popular
        </div>
      )}

      {isCurrent && (
        <div className="absolute top-4 right-4 rounded-full bg-[#eff5ed] border border-[#dce9d7] text-[#668260] text-[9px] font-bold uppercase tracking-[0.12em] px-2.5 py-1">
          Current
        </div>
      )}

      {isDisabled && (
        <div className="absolute top-4 right-4 rounded-full bg-[#f5f1ec] border border-[#e9dfd4] text-[#9b8e81] text-[9px] font-bold uppercase tracking-[0.12em] px-2.5 py-1">
          Unavailable
        </div>
      )}

      <div className="p-5 sm:p-6 flex-1">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center border border-black/[0.03] ${accentStyles.icon}`}>
          <SparklesIcon className="w-5 h-5" />
        </div>

        <h3 className="text-lg font-bold text-[#44362c] mt-4">
          {plan.name}
        </h3>

        {plan.description && (
          <p className="text-xs leading-relaxed text-[#96887b] mt-1 min-h-[32px]">
            {plan.description}
          </p>
        )}

        <div className="mt-5 pb-5 border-b border-[#f0e9e1]">
          {isFree ? (
            <>
              <div className="flex items-baseline gap-2">
                <span className="text-3xl font-bold text-[#6f8969]">
                  Free
                </span>

                {plan.trialDays > 0 && (
                  <span className="text-xs text-[#97887a]">
                    for {plan.trialDays} days
                  </span>
                )}
              </div>

              <p className="text-[11px] text-[#97887a] mt-1">
                {plan.trialDays > 0
                  ? "Try KrownBraids before upgrading."
                  : "No subscription payment required."}
              </p>
            </>
          ) : (
            <>
              <div className="flex items-baseline gap-1">
                <span className="text-3xl font-bold text-[#44362c]">
                  {formatCurrency(price)}
                </span>

                <span className="text-xs text-[#97887a]">
                  /{billingCycle === "yearly" ? "year" : "month"}
                </span>
              </div>

              {billingCycle === "monthly" && plan.yearlyPrice > 0 && (
                <p className="text-[11px] text-[#97887a] mt-1">
                  Or {formatCurrency(plan.yearlyPrice)} billed yearly
                </p>
              )}

              {billingCycle === "yearly" && yearlySaving > 0 && (
                <p className="text-[11px] text-[#6f8969] font-semibold mt-1">
                  Save {formatCurrency(yearlySaving)} per year
                </p>
              )}
            </>
          )}
        </div>

        <div className="mt-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.12em] text-[#a18c78] mb-3">
            What&apos;s included
          </p>

          {features.length > 0 ? (
            <ul className="space-y-3">
              {features.map((feature, index) => (
                <li
                  key={index}
                  className="flex items-start gap-2.5 text-xs text-[#6f6257]"
                >
                  <CheckCircleIcon className="w-4 h-4 text-[#829879] flex-shrink-0" />
                  <span>{feature}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-xs text-[#a09284]">
              Plan features will be available here.
            </p>
          )}
        </div>

        {isDisabled && disabledReason && (
          <p className="text-[11px] text-[#a67b3d] mt-4 leading-relaxed">
            {disabledReason}
          </p>
        )}
      </div>

      <div className="p-5 sm:px-6 pt-0">
        <button
          type="button"
          onClick={onSelect}
          disabled={!selectable}
          className={`w-full rounded-xl py-3 px-4 text-sm font-semibold transition-colors disabled:cursor-not-allowed ${
            isCurrent
              ? "bg-[#f5f1ec] border border-[#e9dfd4] text-[#9a8c7e]"
              : isDisabled
              ? "bg-[#f5f1ec] border border-[#e9dfd4] text-[#a09284]"
              : `${accentStyles.button} text-white shadow-sm`
          }`}
        >
          {isCurrent
            ? "Your current plan"
            : isDisabled
            ? "Not available"
            : isFree
            ? "Start free trial"
            : "Choose this plan"}
        </button>
      </div>
    </article>
  );
}

/* ------------------------------------------------------------------ */
/* Invoice row                                                         */
/* ------------------------------------------------------------------ */

function SalonBillingHistory() {
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [next, setNext] = useState<string | null>(null);
  const [busy, setBusy] = useState(true);
  const [problem, setProblem] = useState("");
  const pending = useRef<AbortController | null>(null);

  const load = useCallback(async (cursor: string | null) => {
    pending.current?.abort();
    const controller = new AbortController();
    pending.current = controller;
    setBusy(true);
    setProblem("");
    try {
      const token = localStorage.getItem("adminToken");
      if (!token) {
        setProblem("Sign in again to see your invoices.");
        return;
      }
      const suffix = cursor ? "?cursor=" + encodeURIComponent(cursor) : "";
      const response = await fetch("/api/auth/subscription/invoices" + suffix, {
        headers: { Authorization: "Bearer " + token },
        cache: "no-store", signal: controller.signal,
      });
      if (response.status === 401 || response.status === 403) {
        setInvoices([]);
        setNext(null);
        setProblem("Sign in as the salon owner to view billing history.");
        return;
      }
      if (!response.ok) throw new Error();
      const result: { data: Invoice[]; nextCursor: string | null } = await response.json();
      if (controller.signal.aborted) return;
      if (!Array.isArray(result.data)) throw new Error();
      setInvoices(previous => {
        const rows = new Map<string, Invoice>();
        if (cursor) previous.forEach(row => rows.set(row.id, row));
        result.data.forEach(row => rows.set(row.id, row));
        return Array.from(rows.values()).sort((a,b) => Date.parse(b.date) - Date.parse(a.date));
      });
      setNext(result.nextCursor ?? null);
    } catch {
      if (!controller.signal.aborted) setProblem("We couldn’t load your invoices. Please try again.");
    } finally {
      if (!controller.signal.aborted) setBusy(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => void load(null), 0);
    const clear = () => {
      window.clearTimeout(timer);
      pending.current?.abort();
      setInvoices([]);
      setNext(null);
      setBusy(false);
      setProblem("Sign in again to see your invoices.");
    };
    window.addEventListener("session-expiring", clear);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("session-expiring", clear);
      pending.current?.abort();
    };
  }, [load]);

  return (
      <section className="rounded-2xl border border-[#e9dfd4] bg-white shadow-[0_5px_25px_rgba(77,57,38,0.035)] overflow-hidden">
        <div className="p-5 sm:p-6">
          <SectionHeader
            icon={<DocumentTextIcon className="w-5 h-5" />}
            title="Billing history"
            subtitle="Review previous payments and download available invoices."
          />
        </div>

        {invoices.length > 0 ? (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[650px]">
              <thead>
                <tr className="bg-[#faf7f3] border-y border-[#eee5dc]">
                  <th className="text-left text-[10px] uppercase tracking-[0.12em] font-bold text-[#9a8b7d] px-6 py-3">
                    Invoice date
                  </th>
                  <th className="text-left text-[10px] uppercase tracking-[0.12em] font-bold text-[#9a8b7d] px-6 py-3">
                    Billing period
                  </th>
                  <th className="text-right text-[10px] uppercase tracking-[0.12em] font-bold text-[#9a8b7d] px-6 py-3">
                    Amount
                  </th>
                  <th className="text-right text-[10px] uppercase tracking-[0.12em] font-bold text-[#9a8b7d] px-6 py-3">
                    Status
                  </th>
                  <th className="text-right text-[10px] uppercase tracking-[0.12em] font-bold text-[#9a8b7d] px-6 py-3">
                    Invoice
                  </th>
                </tr>
              </thead>

              <tbody>
                {invoices.map((invoice) => (
                  <InvoiceRow
                    key={invoice.id}
                    invoice={invoice}
                  />
                ))}
              </tbody>
            </table>
          </div>
        ) : busy || problem || next ? null : (
          <div className="border-t border-[#f0e9e1] px-5 py-12 text-center">
            <div className="w-12 h-12 mx-auto rounded-xl bg-[#f8f3ed] flex items-center justify-center mb-3">
              <ReceiptPercentIcon className="w-6 h-6 text-[#ad987f]" />
            </div>

            <p className="text-sm font-semibold text-[#59483a]">
              No invoices yet
            </p>

            <p className="text-xs text-[#a09284] mt-1">
              Your payment history will appear here once you have
              completed a subscription payment.
            </p>
          </div>
        )}
        {(problem || busy || next) && (
          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-[#eee5dc] px-6 py-4 text-sm text-[#695747]" role="status">
            <span>{busy ? "Loading invoices…" : problem || "More billing history available"}</span>
            {!busy && <button type="button" className="rounded-xl border border-[#e9dfd4] px-4 py-2 font-semibold hover:bg-[#faf6f1]" onClick={() => void load(next)}>
              {problem ? "Retry" : "Load more"}
            </button>}
          </div>
        )}
      </section>
  );
}

function InvoiceRow({ invoice }: { invoice: Invoice }) {
  const statusMap: Record<
    string,
    { label: string; styles: string }
  > = {
    PAID: {
      label: "Paid",
      styles: "bg-[#eff5ed] border-[#dce9d7] text-[#668260]",
    },
    VOID: {
      label: "Void",
      styles: "bg-stone-50 border-stone-200 text-stone-600",
    },
    OPEN: {
      label: "Open",
      styles: "bg-[#fff7e9] border-[#f0e2c4] text-[#a67b3d]",
    },
    UNCOLLECTIBLE: {
      label: "Uncollectible",
      styles: "bg-[#fff1ef] border-[#f0d7d2] text-[#b45e52]",
    },
  };

  const meta = statusMap[invoice.status] || statusMap.OPEN;

  return (
    <tr className="border-b border-[#f1ebe4] last:border-b-0 hover:bg-[#fcfaf7] transition-colors">
      <td className="px-6 py-4 text-sm font-medium text-[#55463a] whitespace-nowrap">
        {formatDate(invoice.date)}
        {invoice.number && <span className="block text-xs text-[#95877a]">{invoice.number}</span>}
      </td>

      <td className="px-6 py-4 text-xs text-[#95877a] whitespace-nowrap">
        {invoice.periodStart && invoice.periodEnd
          ? [formatDate(invoice.periodStart), formatDate(invoice.periodEnd)].join(" – ")
          : "—"}
      </td>

      <td className="px-6 py-4 text-right text-sm font-bold text-[#44362c] whitespace-nowrap">
        {formatCurrency(invoice.amount)}
      </td>

      <td className="px-6 py-4 text-right whitespace-nowrap">
        <span
          className={`inline-flex items-center px-2.5 py-1 rounded-full border text-[10px] font-semibold ${meta.styles}`}
        >
          {meta.label}
        </span>
      </td>

      <td className="px-6 py-4 text-right whitespace-nowrap">
        {invoice.invoiceUrl ? (
          <a
            href={invoice.invoiceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#a77b4d] hover:text-[#795638] transition-colors"
          >
            <ArrowDownTrayIcon className="w-3.5 h-3.5" />
            Download
          </a>
        ) : (
          <span className="text-xs text-[#c0b5a9]">—</span>
        )}
      </td>
    </tr>
  );
}

/* ------------------------------------------------------------------ */
/* Modal wrapper                                                       */
/* ------------------------------------------------------------------ */

function ModalShell({
  children,
  onClose,
  closeDisabled = false,
  maxWidth = "max-w-lg",
}: {
  children: React.ReactNode;
  onClose: () => void;
  closeDisabled?: boolean;
  maxWidth?: string;
}) {
  const mounted = useHydrated();


  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  useEffect(() => {
    if (closeDisabled) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    window.addEventListener("keydown", handleKeyDown);

    return () => {
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [closeDisabled, onClose]);

  if (!mounted) return null;

  return (
    <div
      className="fixed inset-0 z-[300] flex items-end sm:items-center justify-center p-0 sm:p-5 md:pl-72 bg-[#2d241e]/55 backdrop-blur-sm overflow-y-auto"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !closeDisabled) {
          onClose();
        }
      }}
    >
      <div
        className={`relative w-full ${maxWidth} max-h-[92vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#fffdfa] border border-[#e9dfd4] shadow-[0_25px_80px_rgba(40,28,18,0.25)]`}
        role="dialog"
        aria-modal="true"
      >
        {children}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Checkout modal                                                      */
/* ------------------------------------------------------------------ */

function CheckoutModal({
  state,
  onComplete,
  onClose,
}: {
  state: CheckoutState;
  onComplete: () => void | Promise<void>;
  onClose: () => void;
}) {
  const [paid, setPaid] = useState(false);

  const price = planPrice(state.plan, state.cycle);

  return (
    <ModalShell
      onClose={onClose}
      closeDisabled={paid}
      maxWidth="max-w-2xl"
    >
      <div className="flex items-start justify-between gap-4 px-6 py-5 border-b border-[#eee5dc]">
        <div>
          <div className="flex items-center gap-2 text-[10px] font-bold uppercase tracking-[0.14em] text-[#a77b4d] mb-1">
            <LockClosedIcon className="w-3.5 h-3.5" />
            Secure checkout
          </div>

          <h2 className="text-lg font-bold text-[#44362c]">
            {state.plan.name}
          </h2>

          <p className="text-xs text-[#948579] mt-1">
            {formatCurrency(price)} / {state.cycle === "yearly" ? "year" : "month"}
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={paid}
          className="p-2 rounded-xl text-[#97887a] hover:bg-[#f5eee7] transition-colors disabled:opacity-40"
          aria-label="Close checkout"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="relative p-4 sm:p-6">
        <EmbeddedCheckoutProvider
          key={state.clientSecret}
          stripe={stripePromise}
          options={{
            clientSecret: state.clientSecret,
            onComplete: async () => {
              setPaid(true);
              await onComplete();
            },
          }}
        >
          <EmbeddedCheckout />
        </EmbeddedCheckoutProvider>

        {paid && (
          <div className="absolute inset-0 bg-[#fffdfa]/95 backdrop-blur-sm flex flex-col items-center justify-center gap-3 rounded-b-3xl">
            <div className="w-12 h-12 rounded-full bg-[#eff5ed] flex items-center justify-center">
              <ArrowPathIcon className="w-6 h-6 text-[#718b6a] animate-spin" />
            </div>

            <p className="text-sm font-semibold text-[#44362c]">
              Activating your plan...
            </p>

            <p className="text-xs text-[#97887a]">
              Your payment has been submitted.
            </p>
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 px-6 py-4 border-t border-[#eee5dc] bg-[#fcfaf7]">
        <ShieldCheckIcon className="w-4 h-4 text-[#789071] flex-shrink-0" />

        <p className="text-xs text-[#918477]">
          Payments are processed securely by Stripe. Your payment
          details are handled by Stripe.
        </p>
      </div>
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Change plan modal                                                   */
/* ------------------------------------------------------------------ */

function ChangePlanModal({
  plan,
  currentPlan,
  initialCycle,
  loading,
  onConfirm,
  onClose,
}: {
  plan: Plan;
  currentPlan?: Plan;
  initialCycle: BillingCycle;
  loading: boolean;
  onConfirm: (cycle: BillingCycle) => void;
  onClose: () => void;
}) {
  const [cycle, setCycle] = useState<BillingCycle>(
    plan.monthlyPrice === 0 ? "monthly" : initialCycle
  );

  const isFree = plan.monthlyPrice === 0;
  const price = planPrice(plan, cycle);

  const currentPrice = currentPlan
    ? cycle === "yearly"
      ? currentPlan.yearlyPrice
      : currentPlan.monthlyPrice
    : 0;

  const isUpgrade = !isFree && price > currentPrice;
  const priceDiff = isFree ? 0 : price - currentPrice;

  const yearlySaving =
    plan.monthlyPrice > 0 && plan.yearlyPrice > 0
      ? Math.max(0, plan.monthlyPrice * 12 - plan.yearlyPrice)
      : 0;

  return (
    <ModalShell onClose={onClose} closeDisabled={loading}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-[#eee5dc]">
        <div>
          <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-[#a77b4d] mb-1">
            Subscription update
          </p>

          <h2 className="text-lg font-bold text-[#44362c]">
            {isFree
              ? "Start your free trial"
              : isUpgrade
              ? "Upgrade your plan"
              : "Change your plan"}
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="p-2 rounded-xl text-[#97887a] hover:bg-[#f5eee7] transition-colors disabled:opacity-40"
          aria-label="Close"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <div className="rounded-2xl border border-[#eadfd4] bg-[#fcf8f3] p-5">
          <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[#a18c78]">
            Selected plan
          </p>

          <h3 className="text-xl font-bold text-[#44362c] mt-2">
            {plan.name}
          </h3>

          {plan.description && (
            <p className="text-xs text-[#948579] mt-1">
              {plan.description}
            </p>
          )}

          <div className="mt-4 flex items-baseline gap-1">
            <span className="text-3xl font-bold text-[#44362c]">
              {isFree ? "Free" : formatCurrency(price)}
            </span>

            {!isFree && (
              <span className="text-xs text-[#97887a]">
                /{cycle === "yearly" ? "year" : "month"}
              </span>
            )}
          </div>

          {isFree && plan.trialDays > 0 && (
            <p className="text-xs text-[#718b6a] mt-1">
              {plan.trialDays} days included
            </p>
          )}
        </div>

        {!isFree && (
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.1em] text-[#a18c78] mb-3">
              Billing cycle
            </p>

            <BillingCycleToggle
              value={cycle}
              onChange={setCycle}
            />

            {cycle === "yearly" && yearlySaving > 0 && (
              <p className="text-xs text-[#6f8969] font-semibold mt-2">
                You save {formatCurrency(yearlySaving)} compared with
                paying monthly.
              </p>
            )}
          </div>
        )}

        {currentPlan && !isFree && (
          <div className="flex items-center justify-between gap-3 text-sm">
            <span className="text-[#948579]">Current plan</span>

            <span className="text-[#59483a] font-semibold text-right">
              {currentPlan.name} —{" "}
              {formatCurrency(currentPrice)}
              /{cycle === "yearly" ? "yr" : "mo"}
            </span>
          </div>
        )}

        {priceDiff !== 0 && !isFree && (
          <div className="flex items-center justify-between gap-3 text-sm border-t border-[#eee5dc] pt-4">
            <span className="text-[#948579]">
              {isUpgrade ? "Price increase" : "Price decrease"}
            </span>

            <span
              className={`font-bold ${
                isUpgrade ? "text-[#a77b4d]" : "text-[#6f8969]"
              }`}
            >
              {isUpgrade ? "+" : "−"}
              {formatCurrency(Math.abs(priceDiff))}
              <span className="text-[#97887a] font-normal">
                /{cycle === "yearly" ? "yr" : "mo"}
              </span>
            </span>
          </div>
        )}

        <div className="rounded-xl border border-[#e8e1d7] bg-[#faf7f2] p-3.5 flex items-start gap-2.5">
          {isFree ? (
            <CheckCircleIcon className="w-4 h-4 text-[#718b6a] flex-shrink-0 mt-0.5" />
          ) : (
            <LockClosedIcon className="w-4 h-4 text-[#a77b4d] flex-shrink-0 mt-0.5" />
          )}

          <p className="text-xs leading-relaxed text-[#847466]">
            {isFree
              ? "Your free trial will activate immediately. No card is required."
              : currentPlan && currentPlan.monthlyPrice > 0
                ? "Review the amount due before upgrading. Downgrades take effect at renewal."
                : "Enter your card details securely with Stripe on the next screen."}
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-3 px-6 py-5 border-t border-[#eee5dc] bg-[#fcfaf7]">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-xl border border-[#e7ddd2] bg-white text-sm font-semibold text-[#766557] hover:bg-[#f8f3ed] transition-colors disabled:opacity-50"
        >
          Go back
        </button>

        <button
          type="button"
          onClick={() => onConfirm(cycle)}
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#a77b4d] hover:bg-[#90683f] text-white text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <>
              <ArrowPathIcon className="w-4 h-4 animate-spin" />
              Preparing...
            </>
          ) : (
            <>
              <SparklesIcon className="w-4 h-4" />
              {isFree ? "Start free trial" : currentPlan && currentPlan.monthlyPrice > 0
                ? "Review plan change" : "Continue to payment"}
            </>
          )}
        </button>
      </div>
    </ModalShell>
  );
}

/* ------------------------------------------------------------------ */
/* Cancel modal                                                        */
/* ------------------------------------------------------------------ */

function CancelModal({
  loading,
  endDate,
  onConfirm,
  onClose,
}: {
  loading: boolean;
  endDate?: string;
  onConfirm: () => void;
  onClose: () => void;
}) {
  return (
    <ModalShell onClose={onClose} closeDisabled={loading}>
      <div className="flex items-center justify-between px-6 py-5 border-b border-[#eee5dc]">
        <div>
          <p className="text-[10px] uppercase tracking-[0.14em] font-bold text-[#b16c5f] mb-1">
            Subscription settings
          </p>

          <h2 className="text-lg font-bold text-[#44362c]">
            Cancel subscription
          </h2>
        </div>

        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="p-2 rounded-xl text-[#97887a] hover:bg-[#f5eee7] transition-colors disabled:opacity-40"
          aria-label="Close"
        >
          <XMarkIcon className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-5">
        <div className="flex items-start gap-3">
          <div className="w-11 h-11 rounded-xl bg-[#fff1ef] border border-[#f0d7d2] flex items-center justify-center flex-shrink-0">
            <ExclamationTriangleIcon className="w-5 h-5 text-[#b45e52]" />
          </div>

          <div>
            <h3 className="text-sm font-bold text-[#44362c]">
              Are you sure you want to cancel?
            </h3>

            <p className="text-xs text-[#918477] leading-relaxed mt-1.5">
              You&apos;ll keep access to your current plan until the end
              of your billing period
              {endDate ? ` on ${formatDate(endDate)}` : ""}. After
              that, your salon may be paused and unavailable in the
              marketplace.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#eee5dc] bg-[#fcfaf7] p-4">
          <p className="text-[10px] uppercase tracking-[0.12em] font-bold text-[#a18c78] mb-3">
            Features that may be affected
          </p>

          <ul className="space-y-2.5">
            {[
              "Online booking and calendar",
              "Marketplace visibility",
              "Client notifications",
              "Revenue analytics",
            ].map((item) => (
              <li
                key={item}
                className="flex items-center gap-2.5 text-xs text-[#76685c]"
              >
                <XCircleIcon className="w-4 h-4 text-[#bd8176] flex-shrink-0" />
                {item}
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-xl border border-[#e1e9dc] bg-[#f3f7f0] p-3.5 flex items-start gap-2.5">
          <ShieldCheckIcon className="w-4 h-4 text-[#718b6a] flex-shrink-0 mt-0.5" />

          <p className="text-xs leading-relaxed text-[#71836a]">
            You can resume your subscription before it expires.
            Your salon information will remain safe.
          </p>
        </div>
      </div>

      <div className="flex flex-col-reverse sm:flex-row gap-3 px-6 py-5 border-t border-[#eee5dc] bg-[#fcfaf7]">
        <button
          type="button"
          onClick={onClose}
          disabled={loading}
          className="flex-1 px-4 py-3 rounded-xl border border-[#e7ddd2] bg-white text-sm font-semibold text-[#766557] hover:bg-[#f8f3ed] transition-colors disabled:opacity-50"
        >
          Keep my plan
        </button>

        <button
          type="button"
          onClick={onConfirm}
          disabled={loading}
          className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-[#b66c60] hover:bg-[#a35c51] text-white text-sm font-semibold transition-colors disabled:opacity-50"
        >
          {loading ? (
            <>
              <ArrowPathIcon className="w-4 h-4 animate-spin" />
              Cancelling...
            </>
          ) : (
            <>
              <XCircleIcon className="w-4 h-4" />
              Confirm cancellation
            </>
          )}
        </button>
      </div>
    </ModalShell>
  );
}
