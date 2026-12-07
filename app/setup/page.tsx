
"use client";

import { useState, useEffect } from "react";
import type { Dispatch, SetStateAction } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";
import { loadStripe } from "@stripe/stripe-js";
import {
  EmbeddedCheckoutProvider,
  EmbeddedCheckout,
} from "@stripe/react-stripe-js";

import {
  BuildingOfficeIcon,
  PhoneIcon,
  EnvelopeIcon,
  GlobeAltIcon,
  CreditCardIcon,
  ShieldCheckIcon,
  CheckCircleIcon,
  XMarkIcon,
  ArrowLeftIcon,
  ClockIcon,
  MapPinIcon,
  ArrowRightIcon,
  SparklesIcon,
  LockClosedIcon,
  CheckIcon,
} from "@heroicons/react/24/outline";

const stripePromise = loadStripe(
  process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY!
);

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

interface BusinessData {
  name: string;
  description: string;
  email: string;
  phoneNumber: string;
  website: string;
  address: string;
  city: string;
  state: string;
  country: string;
  postalCode: string;
}

interface Plan {
  id: number;
  code: string;
  name: string;
  description: string;
  monthlyPrice: number;
  yearlyPrice: number;
  maxBookingsPerMonth: number;
  maxServices: number;
  onlineBooking: boolean;
  analytics: boolean;
  prioritySupport: boolean;
  customBranding: boolean;
  popular: boolean;
  active: boolean;
  trialDays: number;
  createdAt: string;
  updatedAt: string;
}

interface OnboardingState {
  salonId: number | null;
  ownerId: number | null;
  step: string;
  completed: boolean;
  selectedPlanId: number | null;
  businessData: BusinessData | null;
  defaultPlanId: number | null;
  nextStep: string;
  requiresPayment: boolean;
  status?: string;
}

interface Alert {
  type: "success" | "error";
  message: string;
}

interface AddressOption {
  line_1: string;
  line_2: string;
  post_town: string;
  postcode: string;
}

const STEP_INDEX: Record<string, number> = {
  BUSINESS: 0,
  PLAN: 1,
  PAYMENT: 2,
  REVIEW: 3,
  COMPLETED: 3,
};

const STEPS = [
  {
    id: "business",
    label: "Business details",
    description: "Tell us about your salon",
    icon: BuildingOfficeIcon,
  },
  {
    id: "plan",
    label: "Choose a plan",
    description: "Find the right subscription",
    icon: CreditCardIcon,
  },
  {
    id: "payment",
    label: "Payment",
    description: "Secure your subscription",
    icon: ShieldCheckIcon,
  },
  {
    id: "review",
    label: "Confirmation",
    description: "Your application is submitted",
    icon: CheckCircleIcon,
  },
];

const SUBMITTED_STATUSES = [
  "PENDING_APPROVAL",
  "APPROVED",
  "ACTIVE",
];

/* ------------------------------------------------------------------ */
/* Shared styles                                                       */
/* ------------------------------------------------------------------ */

const COLORS = {
  brown: "#302719",
  accent: "#9A6426",
  accentHover: "#80521F",
  muted: "#74664F",
  border: "#E6DDCA",
};

const inputClass =
  "w-full rounded-xl border border-[#E6DDCA] bg-white px-4 py-3 text-sm text-[#302719] placeholder:text-[#A99C85] outline-none transition-all focus:border-[#9A6426] focus:ring-4 focus:ring-[#9A6426]/10 disabled:cursor-not-allowed disabled:bg-[#F8F5EE] disabled:opacity-70";

const labelClass =
  "mb-2 block text-xs font-semibold uppercase tracking-[0.12em] text-[#74664F]";

const primaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-5 py-3 text-sm font-semibold text-white shadow-sm transition-all hover:bg-[#80521F] hover:shadow-md disabled:cursor-not-allowed disabled:opacity-50";

const secondaryButtonClass =
  "inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-white px-5 py-3 text-sm font-semibold text-[#74664F] transition-all hover:border-[#C9B58F] hover:bg-[#FAF7F0] hover:text-[#302719] disabled:cursor-not-allowed disabled:opacity-50";

/* ------------------------------------------------------------------ */
/* Page                                                                */
/* ------------------------------------------------------------------ */

export default function SetupPage() {
  const router = useRouter();

  const [currentStep, setCurrentStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState<Alert | null>(null);
  const [salonId, setSalonId] = useState<number | null>(null);
  const [loadingOnboarding, setLoadingOnboarding] = useState(true);

  const [businessData, setBusinessData] = useState<BusinessData>({
    name: "",
    description: "",
    email: "",
    phoneNumber: "",
    website: "",
    address: "",
    city: "",
    state: "",
    country: "United Kingdom",
    postalCode: "",
  });

  const [selectedPlanId, setSelectedPlanId] = useState<number | null>(null);
  const [plans, setPlans] = useState<Plan[]>([]);
  const [plansLoading, setPlansLoading] = useState(true);
  const [defaultPlanId, setDefaultPlanId] = useState<number | null>(null);
  const [requiresPayment, setRequiresPayment] = useState(false);
  const [nextStep, setNextStep] = useState<string>("BUSINESS");

  // Stripe checkout state
  const [clientSecret, setClientSecret] = useState<string | null>(null);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [preparing, setPreparing] = useState(false);
  const [verifyingPayment, setVerifyingPayment] = useState(false);

  /* ---------------------------------------------------------------- */
  /* Data fetching                                                     */
  /* ---------------------------------------------------------------- */

  const fetchPlans = async () => {
    try {
      setPlansLoading(true);

      const response = await fetch("/api/auth/subscription/plan", {
        method: "GET",
        cache: "no-store",
      });

      if (response.ok) {
        const data = await response.json();

        const plansArray = Array.isArray(data)
          ? data
          : data.data || data.plans || [];

        setPlans(
          plansArray.filter((plan: Plan) => plan.active !== false)
        );
      } else {
        setPlans([]);
      }
    } catch (error) {
      console.error("Error fetching plans:", error);
      setPlans([]);
    } finally {
      setPlansLoading(false);
    }
  };

  const loadOnboardingProgress = async () => {
    try {
      setLoadingOnboarding(true);

      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      const response = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.ok) {
        const data: OnboardingState = await response.json();

        const alreadyDone =
          data.step === "COMPLETED" ||
          data.completed === true ||
          SUBMITTED_STATUSES.includes(data.status ?? "");

        if (alreadyDone) {
          router.replace("/pending");
          return;
        }

        if (data.step === "REVIEW" && data.salonId) {
          try {
            const salonRes = await fetch(
              `/api/auth/business/salons/${data.salonId}`,
              {
                headers: {
                  Authorization: `Bearer ${token}`,
                },
              }
            );

            if (salonRes.ok) {
              const salonJson = await salonRes.json();
              const salon = salonJson.data || salonJson;

              if (SUBMITTED_STATUSES.includes(salon.status)) {
                router.replace("/pending");
                return;
              }
            }
          } catch {
            // Continue with the onboarding flow.
          }
        }

        setNextStep(data.nextStep || "BUSINESS");
        setRequiresPayment(Boolean(data.requiresPayment));
        setDefaultPlanId(data.defaultPlanId ?? null);

        const stepIdx = STEP_INDEX[data.step] ?? 0;
        setCurrentStep(stepIdx);

        if (data.businessData) {
          setBusinessData(data.businessData);

          localStorage.setItem(
            "setupBusinessData",
            JSON.stringify(data.businessData)
          );
        }

        if (data.salonId) {
          setSalonId(data.salonId);

          localStorage.setItem(
            "setupSalonId",
            String(data.salonId)
          );
        }

        if (data.selectedPlanId) {
          setSelectedPlanId(data.selectedPlanId);

          localStorage.setItem(
            "setupSelectedPlanId",
            String(data.selectedPlanId)
          );
        } else if (data.defaultPlanId) {
          setSelectedPlanId(null);
        }
      } else if (response.status === 404) {
        setCurrentStep(0);
      } else if (response.status === 401 || response.status === 403) {
        localStorage.removeItem("adminToken");
        localStorage.removeItem("adminData");
        router.replace("/login");
      }
    } catch (error) {
      console.warn("Error loading onboarding progress:", error);
    } finally {
      setLoadingOnboarding(false);
    }
  };

  useEffect(() => {
    const token = localStorage.getItem("adminToken");

    if (!token) {
      router.replace("/login");
      return;
    }

    const pending = window.setTimeout(() => {
      void fetchPlans();
      void loadOnboardingProgress();
    }, 0);
    return () => window.clearTimeout(pending);

    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [router]);

  /* ---------------------------------------------------------------- */
  /* Helpers                                                           */
  /* ---------------------------------------------------------------- */

  const showAlert = (
    type: "success" | "error",
    message: string
  ) => {
    setAlert({ type, message });

    window.setTimeout(() => {
      setAlert((current) =>
        current?.message === message ? null : current
      );
    }, 5000);
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("setupSalonId");
    localStorage.removeItem("setupSelectedPlanId");
    localStorage.removeItem("setupBusinessData");

    router.push("/login");
  };

  const hasValidBusinessData = () => {
    return Boolean(
      businessData.name.trim() ||
        businessData.address.trim() ||
        businessData.city.trim()
    );
  };

  /* ---------------------------------------------------------------- */
  /* Save onboarding                                                   */
  /* ---------------------------------------------------------------- */

  const saveOnboardingProgress = async (
    stepName: string,
    planIdOverride?: number | null
  ): Promise<OnboardingState | null> => {
    try {
      const token = localStorage.getItem("adminToken");

      if (!token) return null;

      const effectivePlanId =
        planIdOverride ?? selectedPlanId;

      const payload: Record<string, unknown> = {
        salonId,
        step: stepName,
        completed: false,
      };

      if (hasValidBusinessData()) {
        payload.businessData = businessData;
      }

      if (effectivePlanId != null) {
        payload.selectedPlanId = effectivePlanId;
      }

      const response = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify(payload),
        }
      );

      if (!response.ok) {
        const error = await response.json().catch(() => ({}));

        console.error("Save onboarding failed:", error);
        return null;
      }

      const data: OnboardingState = await response.json();

      setNextStep(data.nextStep || stepName);
      setRequiresPayment(Boolean(data.requiresPayment));
      setDefaultPlanId(data.defaultPlanId ?? defaultPlanId);

      if (data.salonId) {
        setSalonId(data.salonId);

        localStorage.setItem(
          "setupSalonId",
          String(data.salonId)
        );
      }

      if (data.selectedPlanId) {
        setSelectedPlanId(data.selectedPlanId);

        localStorage.setItem(
          "setupSelectedPlanId",
          String(data.selectedPlanId)
        );
      }

      if (data.businessData) {
        setBusinessData(data.businessData);

        localStorage.setItem(
          "setupBusinessData",
          JSON.stringify(data.businessData)
        );
      }

      return data;
    } catch (error) {
      console.warn("Error saving onboarding progress:", error);
      return null;
    }
  };

  /* ---------------------------------------------------------------- */
  /* Step actions                                                      */
  /* ---------------------------------------------------------------- */

  const handleBusinessSubmit = async () => {
    if (!businessData.name.trim()) {
      return showAlert("error", "Please enter your salon name.");
    }

    if (!businessData.address.trim()) {
      return showAlert("error", "Please enter your salon address.");
    }

    if (!businessData.city.trim()) {
      return showAlert("error", "Please enter your city.");
    }

    if (!businessData.postalCode.trim()) {
      return showAlert("error", "Please enter your postcode.");
    }

    setLoading(true);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        showAlert("error", "Please sign in again.");
        router.push("/login");
        return;
      }

      const saved = await saveOnboardingProgress("BUSINESS");

      if (saved) {
        showAlert(
          "success",
          "Your business details have been saved."
        );

        setCurrentStep(STEP_INDEX[saved.nextStep] ?? 1);
      } else {
        showAlert(
          "error",
          "We could not save your business details. Please try again."
        );
      }
    } catch (error) {
      console.error("Registration error:", error);

      showAlert(
        "error",
        "Connection error. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handlePlanSelect = async (planId: number) => {
    if (loading) return;

    setSelectedPlanId(planId);
    setLoading(true);

    const chosen = plans.find((plan) => plan.id === planId);

    const chosenIsTrial = chosen
      ? chosen.trialDays > 0 || chosen.monthlyPrice === 0
      : true;

    try {
      const saved = await saveOnboardingProgress("PLAN", planId);

      if (!saved) {
        showAlert("error", "We could not save your selected plan.");
        return;
      }

      let nextIdx = chosenIsTrial ? 3 : 2;

      const serverIdx = STEP_INDEX[saved.nextStep];

      if (serverIdx != null && serverIdx > nextIdx) {
        nextIdx = serverIdx;
      }

      setCurrentStep(nextIdx);

      if (chosenIsTrial) {
        showAlert(
          "success",
          "Your free plan has been selected successfully."
        );
      }
    } catch (error) {
      console.warn("Plan selection failed:", error);

      showAlert(
        "error",
        "Something went wrong while selecting your plan."
      );
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------------------------------------- */
  /* Stripe payment                                                    */
  /* ---------------------------------------------------------------- */

  const handlePayment = async () => {
    if (!selectedPlanId) {
      return showAlert("error", "Please select a plan.");
    }

    setPreparing(true);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token || !salonId) {
        showAlert(
          "error",
          "Your session has expired. Please sign in again."
        );
        return;
      }

      const response = await fetch(
        "/api/auth/payment/initialize",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            salonId,
            planId: selectedPlanId,
          }),
        }
      );

      const data = await response.json();

      if (
        !response.ok ||
        !data.success ||
        !data.clientSecret
      ) {
        throw new Error(
          data.message ||
            "Payment initialization failed. Please try again."
        );
      }

      await saveOnboardingProgress("PAYMENT");

      setClientSecret(data.clientSecret);
      setCheckoutOpen(true);
    } catch (error) {
      console.error("Payment error:", error);

      showAlert(
        "error",
        error instanceof Error
          ? error.message
          : "Payment error. Please try again."
      );
    } finally {
      setPreparing(false);
    }
  };

  const verifyPaymentAndAdvance = async () => {
    const token = localStorage.getItem("adminToken");

    if (!token || !salonId) {
      showAlert("error", "Your session has expired.");
      return;
    }

    if (verifyingPayment) return;

    setVerifyingPayment(true);

    try {
      let salonStatus: string | null = null;

      // Allow the webhook time to update the salon record.
      for (let attempt = 0; attempt < 3; attempt++) {
        const response = await fetch(
          `/api/auth/business/salons/${salonId}`,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        if (response.ok) {
          const json = await response.json();
          const salon = json.data || json;

          salonStatus = salon.status;

          if (
  salonStatus !== null &&
  [
    "PAYMENT_CONFIRMED",
    "PENDING_APPROVAL",
    "APPROVED",
    "ACTIVE",
  ].includes(salonStatus)
) {
  break;
}
        }

        if (attempt < 2) {
          await new Promise((resolve) =>
            window.setTimeout(resolve, 1500)
          );
        }
      }

      if (
        [
          "PAYMENT_CONFIRMED",
          "PENDING_APPROVAL",
          "APPROVED",
          "ACTIVE",
        ].includes(salonStatus ?? "")
      ) {
        setCheckoutOpen(false);
        setClientSecret(null);
        setCurrentStep(3);

        showAlert(
          "success",
          "Payment confirmed. Your salon registration is now being reviewed."
        );
      } else {
        showAlert(
          "error",
          "Your payment is still processing. Please wait a moment and try again."
        );
      }
    } catch (error) {
      console.error("Payment verification error:", error);

      showAlert(
        "error",
        "We could not verify your payment. Please try again."
      );
    } finally {
      setVerifyingPayment(false);
    }
  };

  const handleCheckoutComplete = async () => {
    await verifyPaymentAndAdvance();
  };

  /* ---------------------------------------------------------------- */
  /* Navigation                                                        */
  /* ---------------------------------------------------------------- */

  const goToStep = async (stepIdx: number) => {
    if (stepIdx < 0 || stepIdx >= STEPS.length) return;
    if (loading) return;

    // Do not allow editing business details after salon creation.
    if (stepIdx === 0 && salonId) return;

    // Do not allow skipping forward.
    if (stepIdx > currentStep) return;

    setCurrentStep(stepIdx);

    const stepName =
      Object.keys(STEP_INDEX).find(
        (key) => STEP_INDEX[key] === stepIdx
      ) || "BUSINESS";

    if (stepIdx !== 0) {
      await saveOnboardingProgress(stepName);
    }
  };

  const selectedPlan = plans.find(
    (plan) => plan.id === selectedPlanId
  );

  const isTrialPlan = Boolean(
    selectedPlan &&
      (selectedPlan.trialDays > 0 ||
        selectedPlan.monthlyPrice === 0)
  );

  /* ---------------------------------------------------------------- */
  /* Loading screen                                                    */
  /* ---------------------------------------------------------------- */

  if (loadingOnboarding) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#E9D9A9] px-5">
        <div className="text-center">
          <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-white shadow-sm">
            <div className="h-8 w-8 animate-spin rounded-full border-[3px] border-[#E6DDCA] border-t-[#9A6426]" />
          </div>

          <p className="mt-5 text-sm font-semibold text-[#302719]">
            Preparing your salon setup
          </p>

          <p className="mt-1 text-xs text-[#74664F]">
            Restoring your onboarding progress...
          </p>
        </div>
      </div>
    );
  }

  /* ---------------------------------------------------------------- */
  /* Main page                                                         */
  /* ---------------------------------------------------------------- */

  return (
    <div className="min-h-screen bg-[#E9D9A9] px-4 py-6 sm:px-6 sm:py-10">
      {/* Alert */}
      {alert && (
        <div className="fixed left-0 right-0 top-4 z-[9999] flex justify-center px-4">
          <div
            role="alert"
            className={`flex w-full max-w-md items-start gap-3 rounded-2xl border bg-white px-4 py-4 shadow-xl ${
              alert.type === "success"
                ? "border-emerald-200"
                : "border-red-200"
            }`}
          >
            <div
              className={`flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full ${
                alert.type === "success"
                  ? "bg-emerald-50 text-emerald-600"
                  : "bg-red-50 text-red-600"
              }`}
            >
              {alert.type === "success" ? (
                <CheckCircleIcon className="h-5 w-5" />
              ) : (
                <XMarkIcon className="h-5 w-5" />
              )}
            </div>

            <p className="flex-1 pt-1 text-sm text-[#302719]">
              {alert.message}
            </p>

            <button
              type="button"
              onClick={() => setAlert(null)}
              className="text-[#A99C85] transition hover:text-[#302719]"
              aria-label="Dismiss notification"
            >
              <XMarkIcon className="h-5 w-5" />
            </button>
          </div>
        </div>
      )}

      <div className="mx-auto max-w-7xl">
        {/* Top navigation */}
        <header className="mb-7 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Image
              src="/assets/img/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={48}
              height={48}
              className="h-11 w-11 rounded-xl object-contain"
              priority
            />

            <div>
              <p className="text-base font-extrabold tracking-tight text-[#302719]">
                KROWN<span className="text-[#9A6426]">BRAIDS</span>
              </p>
              <p className="text-[10px] font-semibold uppercase tracking-[0.2em] text-[#74664F]">
                Salon partner portal
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleLogout}
            className="rounded-xl border border-[#D7C69F] bg-white/50 px-4 py-2.5 text-xs font-semibold text-[#74664F] transition hover:bg-white hover:text-[#302719]"
          >
            Sign out
          </button>
        </header>

        {/* Page heading */}
        <div className="mb-7">
          <div className="mb-2 inline-flex items-center gap-2 rounded-full border border-[#D7C69F] bg-white/40 px-3 py-1.5">
            <SparklesIcon className="h-3.5 w-3.5 text-[#9A6426]" />
            <span className="text-[10px] font-bold uppercase tracking-[0.15em] text-[#80521F]">
              Salon onboarding
            </span>
          </div>

          <h1 className="text-2xl font-extrabold tracking-tight text-[#302719] sm:text-3xl">
            Set up your salon
          </h1>

          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#74664F]">
            Complete a few steps to bring your salon onto KrownBraids.
            You can save your progress and continue later.
          </p>
        </div>

        {/* Main workspace */}
        <div className="grid overflow-hidden rounded-3xl border border-[#E6DDCA] bg-white shadow-[0_20px_60px_rgba(65,48,20,0.12)] lg:grid-cols-[290px_minmax(0,1fr)]">
          {/* Sidebar */}
          <aside className="relative overflow-hidden bg-[#302719] px-6 py-7 text-white lg:px-7 lg:py-9">
            <div className="pointer-events-none absolute -right-20 -top-20 h-64 w-64 rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute -right-10 -top-10 h-44 w-44 rounded-full border border-white/[0.06]" />
            <div className="pointer-events-none absolute -bottom-20 -left-20 h-56 w-56 rounded-full bg-[#9A6426]/10 blur-3xl" />

            <div className="relative">
              <div className="mb-8 hidden lg:block">
                <p className="text-[10px] font-bold uppercase tracking-[0.22em] text-[#D6B77D]">
                  Your journey
                </p>

                <h2 className="mt-3 text-xl font-bold leading-snug">
                  Everything your salon needs to get started.
                </h2>

                <p className="mt-2 text-xs leading-relaxed text-white/50">
                  Follow the steps below to complete your salon registration.
                </p>
              </div>

              {/* Desktop step navigation */}
              <div className="hidden space-y-2 lg:block">
                {STEPS.map((step, index) => {
                  const Icon = step.icon;
                  const completed = index < currentStep;
                  const active = index === currentStep;
                  const clickable = index <= currentStep;

                  return (
                    <button
                      key={step.id}
                      type="button"
                      disabled={!clickable || loading}
                      onClick={() => goToStep(index)}
                      className={`group flex w-full items-center gap-3 rounded-2xl p-3 text-left transition ${
                        active
                          ? "bg-white text-[#302719] shadow-lg"
                          : completed
                          ? "bg-white/[0.08] text-white hover:bg-white/[0.12]"
                          : "cursor-not-allowed text-white/35"
                      }`}
                    >
                      <div
                        className={`flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl ${
                          active
                            ? "bg-[#F3E8D0] text-[#9A6426]"
                            : completed
                            ? "bg-[#9A6426]/20 text-[#D6B77D]"
                            : "bg-white/[0.07] text-white/35"
                        }`}
                      >
                        {completed ? (
                          <CheckIcon className="h-5 w-5" />
                        ) : (
                          <Icon className="h-5 w-5" />
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p
                          className={`text-xs font-bold ${
                            active ? "text-[#302719]" : ""
                          }`}
                        >
                          {step.label}
                        </p>

                        <p
                          className={`mt-1 text-[10px] ${
                            active
                              ? "text-[#74664F]"
                              : "text-white/40"
                          }`}
                        >
                          {step.description}
                        </p>
                      </div>

                      {active && (
                        <ArrowRightIcon className="h-4 w-4 text-[#9A6426]" />
                      )}
                    </button>
                  );
                })}
              </div>

              {/* Mobile progress */}
              <div className="lg:hidden">
                <div className="mb-4 flex items-center justify-between">
                  <p className="text-xs font-semibold text-white">
                    Step {currentStep + 1} of {STEPS.length}
                  </p>

                  <p className="text-[10px] font-semibold uppercase tracking-wider text-[#D6B77D]">
                    {Math.round(
                      ((currentStep + 1) / STEPS.length) * 100
                    )}
                    % complete
                  </p>
                </div>

                <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                  <div
                    className="h-full rounded-full bg-[#D6B77D] transition-all duration-500"
                    style={{
                      width: `${
                        ((currentStep + 1) / STEPS.length) * 100
                      }%`,
                    }}
                  />
                </div>

                <div className="mt-4 flex items-center gap-2">
                  {STEPS.map((step, index) => (
                    <div
                      key={step.id}
                      className={`h-1 flex-1 rounded-full ${
                        index <= currentStep
                          ? "bg-[#D6B77D]"
                          : "bg-white/15"
                      }`}
                    />
                  ))}
                </div>
              </div>

              {/* Sidebar footer */}
              <div className="mt-10 hidden border-t border-white/10 pt-6 lg:block">
                <div className="flex items-start gap-3">
                  <div className="flex h-9 w-9 flex-shrink-0 items-center justify-center rounded-xl bg-white/10 text-[#D6B77D]">
                    <ShieldCheckIcon className="h-5 w-5" />
                  </div>

                  <div>
                    <p className="text-xs font-semibold text-white">
                      Secure onboarding
                    </p>

                    <p className="mt-1 text-[10px] leading-relaxed text-white/40">
                      Your business information and payment details are handled securely.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </aside>

          {/* Main content */}
          <main className="min-w-0 px-5 py-7 sm:px-8 sm:py-9 lg:px-10 lg:py-10">
            <div className="mb-7 flex items-start justify-between gap-4 border-b border-[#EDE5D5] pb-6">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-[#9A6426]">
                  Step {currentStep + 1}
                </p>

                <h2 className="mt-2 text-xl font-extrabold tracking-tight text-[#302719] sm:text-2xl">
                  {currentStep === 0 && "Business information"}
                  {currentStep === 1 && "Choose your subscription"}
                  {currentStep === 2 && "Complete your payment"}
                  {currentStep === 3 && "Registration confirmation"}
                </h2>

                <p className="mt-1.5 text-xs leading-relaxed text-[#81745F] sm:text-sm">
                  {currentStep === 0 &&
                    "Enter your salon details so customers can find and recognise your business."}
                  {currentStep === 1 &&
                    "Compare the available plans and select the one that works for your salon."}
                  {currentStep === 2 &&
                    "Review your subscription and complete payment securely."}
                  {currentStep === 3 &&
                    "Your registration has been received. Here is what happens next."}
                </p>
              </div>

              <div className="hidden h-12 w-12 flex-shrink-0 items-center justify-center rounded-2xl bg-[#F8F3E8] text-[#9A6426] sm:flex">
                {currentStep === 0 && (
                  <BuildingOfficeIcon className="h-6 w-6" />
                )}
                {currentStep === 1 && (
                  <CreditCardIcon className="h-6 w-6" />
                )}
                {currentStep === 2 && (
                  <ShieldCheckIcon className="h-6 w-6" />
                )}
                {currentStep === 3 && (
                  <CheckCircleIcon className="h-6 w-6" />
                )}
              </div>
            </div>

            <div className="min-h-[380px]">
              {currentStep === 0 && (
                <BusinessRegistration
                  data={businessData}
                  setData={setBusinessData}
                  onSubmit={handleBusinessSubmit}
                  loading={loading}
                  onLogout={handleLogout}
                />
              )}

              {currentStep === 1 && (
                <PlanSelection
                  plans={plans}
                  selectedPlanId={selectedPlanId}
                  defaultPlanId={defaultPlanId}
                  onSelectPlan={handlePlanSelect}
                  loading={plansLoading || loading}
                  onBack={() => goToStep(0)}
                />
              )}

              {currentStep === 2 && (
                <PaymentStep
                  selectedPlan={selectedPlan}
                  onPay={handlePayment}
                  loading={loading || preparing}
                  onBack={() => goToStep(1)}
                />
              )}

              {currentStep === 3 && (
                <ReviewStep
                  isTrial={isTrialPlan}
                  planName={selectedPlan?.name ?? ""}
                  trialDays={selectedPlan?.trialDays ?? 0}
                />
              )}
            </div>

            <div className="mt-9 flex flex-col items-center justify-between gap-3 border-t border-[#EDE5D5] pt-5 sm:flex-row">
              <p className="text-[10px] text-[#A99C85]">
                KrownBraids · {new Date().getFullYear()}
              </p>

              <div className="flex items-center gap-1.5 text-[10px] text-[#A99C85]">
                <LockClosedIcon className="h-3.5 w-3.5" />
                Secure salon registration
              </div>
            </div>
          </main>
        </div>
      </div>

      {/* Stripe embedded checkout */}
      {checkoutOpen && clientSecret && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-[#302719]/70 p-3 backdrop-blur-sm sm:p-6"
          onClick={() => {
            if (!verifyingPayment) {
              setCheckoutOpen(false);
              setClientSecret(null);
            }
          }}
        >
          <div
            className="relative max-h-[92vh] w-full max-w-lg overflow-y-auto rounded-3xl bg-white shadow-2xl"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="sticky top-0 flex items-center justify-between border-b border-[#EDE5D5] bg-white px-5 py-4">
              <div>
                <p className="text-sm font-bold text-[#302719]">
                  Complete payment
                </p>
                <p className="mt-0.5 text-[10px] text-[#81745F]">
                  Secure checkout powered by Stripe
                </p>
              </div>

              <button
                type="button"
                onClick={() => {
                  if (!verifyingPayment) {
                    setCheckoutOpen(false);
                    setClientSecret(null);
                  }
                }}
                disabled={verifyingPayment}
                aria-label="Close checkout"
                className="rounded-xl p-2 text-[#A99C85] transition hover:bg-[#F8F5EE] hover:text-[#302719] disabled:opacity-50"
              >
                <XMarkIcon className="h-5 w-5" />
              </button>
            </div>

            <div className="p-3 sm:p-5">
              <EmbeddedCheckoutProvider
                stripe={stripePromise}
                options={{
                  clientSecret,
                  onComplete: handleCheckoutComplete,
                }}
              >
                <EmbeddedCheckout />
              </EmbeddedCheckoutProvider>
            </div>

            <div className="border-t border-[#EDE5D5] bg-[#FAF8F3] px-5 py-4">
              <p className="mb-3 text-center text-xs text-[#81745F]">
                Already completed payment? You can check its status below.
              </p>

              <button
                type="button"
                onClick={handleCheckoutComplete}
                disabled={verifyingPayment}
                className={`${primaryButtonClass} w-full`}
              >
                {verifyingPayment ? (
                  <>
                    <Spinner />
                    Verifying payment...
                  </>
                ) : (
                  <>
                    Confirm payment
                    <ArrowRightIcon className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 1 — Business registration                                      */
/* ------------------------------------------------------------------ */

function BusinessRegistration({
  data,
  setData,
  onSubmit,
  loading,
  onLogout,
}: {
  data: BusinessData;
  setData: Dispatch<SetStateAction<BusinessData>>;
  onSubmit: () => void;
  loading: boolean;
  onLogout: () => void;
}) {
  const update = (patch: Partial<BusinessData>) => {
    setData((previous) => ({
      ...previous,
      ...patch,
    }));
  };

  return (
    <div className="space-y-7">
      {/* Business identity */}
      <section>
        <SectionHeading
          title="Business identity"
          description="Start with the details customers will recognise."
        />

        <div className="mt-5 space-y-5">
          <div>
            <label className={labelClass}>
              Salon name <span className="text-[#9A6426]">*</span>
            </label>

            <div className="relative">
              <BuildingOfficeIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99C85]" />

              <input
                type="text"
                value={data.name}
                onChange={(event) =>
                  update({ name: event.target.value })
                }
                className={`${inputClass} pl-12`}
                placeholder="e.g. Crowned Beauty Studio"
                disabled={loading}
                required
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>
              Business description
            </label>

            <textarea
              value={data.description}
              onChange={(event) =>
                update({ description: event.target.value })
              }
              className={`${inputClass} resize-none`}
              placeholder="Tell customers a little about your salon, your services and what makes your business special..."
              rows={4}
              disabled={loading}
            />

            <p className="mt-1.5 text-right text-[10px] text-[#A99C85]">
              A short introduction helps customers understand your salon.
            </p>
          </div>
        </div>
      </section>

      {/* Contact details */}
      <section className="border-t border-[#EDE5D5] pt-6">
        <SectionHeading
          title="Contact information"
          description="How customers can reach your salon."
        />

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <div>
            <label className={labelClass}>Business email</label>

            <div className="relative">
              <EnvelopeIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99C85]" />

              <input
                type="email"
                value={data.email}
                onChange={(event) =>
                  update({ email: event.target.value })
                }
                className={`${inputClass} pl-12`}
                placeholder="hello@yoursalon.co.uk"
                disabled={loading}
              />
            </div>
          </div>

          <div>
            <label className={labelClass}>Phone number</label>

            <div className="relative">
              <PhoneIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99C85]" />

              <input
                type="tel"
                value={data.phoneNumber}
                onChange={(event) =>
                  update({ phoneNumber: event.target.value })
                }
                className={`${inputClass} pl-12`}
                placeholder="07123 456789"
                disabled={loading}
              />
            </div>
          </div>

          <div className="sm:col-span-2">
            <label className={labelClass}>Website</label>

            <div className="relative">
              <GlobeAltIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99C85]" />

              <input
                type="url"
                value={data.website}
                onChange={(event) =>
                  update({ website: event.target.value })
                }
                className={`${inputClass} pl-12`}
                placeholder="https://www.yoursalon.co.uk"
                disabled={loading}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Address */}
      <section className="border-t border-[#EDE5D5] pt-6">
        <SectionHeading
          title="Salon location"
          description="Add the address where customers can visit your salon."
        />

        <div className="mt-5 grid grid-cols-1 gap-5 sm:grid-cols-2">
          <PostcodeAddressFields
            postalCode={data.postalCode}
            address={data.address}
            city={data.city}
            onChange={update}
            disabled={loading}
          />

          <div className="sm:col-span-2">
            <label className={labelClass}>Country</label>

            <select
              value={data.country}
              onChange={(event) =>
                update({ country: event.target.value })
              }
              className={inputClass}
              disabled={loading}
            >
              <option value="United Kingdom">
                United Kingdom
              </option>
            </select>

            <p className="mt-1.5 text-[10px] text-[#A99C85]">
              KrownBraids currently operates in the United Kingdom.
            </p>
          </div>
        </div>
      </section>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[#EDE5D5] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onLogout}
          className={secondaryButtonClass}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Return to sign in
        </button>

        <button
          type="button"
          onClick={onSubmit}
          disabled={loading}
          className={primaryButtonClass}
        >
          {loading ? (
            <>
              <Spinner />
              Saving business...
            </>
          ) : (
            <>
              Continue to plans
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Reusable section heading                                            */
/* ------------------------------------------------------------------ */

function SectionHeading({
  title,
  description,
}: {
  title: string;
  description: string;
}) {
  return (
    <div>
      <h3 className="text-sm font-bold text-[#302719]">
        {title}
      </h3>

      <p className="mt-1 text-xs text-[#81745F]">
        {description}
      </p>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Postcode → Address lookup                                           */
/* ------------------------------------------------------------------ */

function PostcodeAddressFields({
  postalCode,
  address,
  city,
  onChange,
  disabled,
}: {
  postalCode: string;
  address: string;
  city: string;
  onChange: (patch: Partial<BusinessData>) => void;
  disabled?: boolean;
}) {
  const [addresses, setAddresses] = useState<AddressOption[]>([]);
  const [lookupLoading, setLookupLoading] = useState(false);
  const [lookupError, setLookupError] = useState<string | null>(null);

  const lookupPostcode = async () => {
    const cleaned = postalCode.trim().replace(/\s+/g, "");

    if (!cleaned) {
      setLookupError("Enter a postcode first.");
      return;
    }

    const apiKey = process.env.NEXT_PUBLIC_IDEAL_POSTCODES_API_KEY;

    if (!apiKey) {
      setLookupError(
        "Address lookup is not configured. You can enter the address manually."
      );
      return;
    }

    setLookupLoading(true);
    setLookupError(null);
    setAddresses([]);

    try {
      const response = await fetch(
        `https://api.ideal-postcodes.co.uk/v1/postcodes/${encodeURIComponent(
          cleaned
        )}?api_key=${encodeURIComponent(apiKey)}`
      );

      if (!response.ok) {
        setLookupError(
          "We could not find addresses for that postcode."
        );
        return;
      }

      const json = await response.json();
      const results = json?.result ?? [];

      if (!results.length) {
        setLookupError(
          "No addresses were found for that postcode."
        );
        return;
      }

      const options: AddressOption[] = results.map(
        (result: AddressOption) => ({
          line_1: result.line_1 || "",
          line_2: result.line_2 || "",
          post_town: result.post_town || "",
          postcode: result.postcode || "",
        })
      );

      setAddresses(options);

      if (options.length === 1) {
        applyAddress(options[0]);
      }
    } catch (error) {
      console.error("Postcode lookup failed:", error);

      setLookupError(
        "Address lookup failed. Please try again or enter your address manually."
      );
    } finally {
      setLookupLoading(false);
    }
  };

  const applyAddress = (selected: AddressOption) => {
    onChange({
      address: [selected.line_1, selected.line_2]
        .filter(Boolean)
        .join(", "),
      city: selected.post_town,
      postalCode: selected.postcode,
    });

    setAddresses([]);
    setLookupError(null);
  };

  return (
    <>
      <div className="sm:col-span-2">
        <label className={labelClass}>
          UK postcode <span className="text-[#9A6426]">*</span>
        </label>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <MapPinIcon className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-[#A99C85]" />

            <input
              type="text"
              value={postalCode}
              onChange={(event) => {
                onChange({
                  postalCode: event.target.value,
                });

                setLookupError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter") {
                  event.preventDefault();
                  lookupPostcode();
                }
              }}
              className={`${inputClass} pl-12`}
              placeholder="e.g. SW1A 1AA"
              disabled={disabled || lookupLoading}
            />
          </div>

          <button
            type="button"
            onClick={lookupPostcode}
            disabled={disabled || lookupLoading}
            className={secondaryButtonClass}
          >
            {lookupLoading ? (
              <>
                <Spinner />
                Searching...
              </>
            ) : (
              <>
                <MapPinIcon className="h-4 w-4" />
                Find address
              </>
            )}
          </button>
        </div>

        {lookupError && (
          <p className="mt-2 text-xs text-red-600">
            {lookupError}
          </p>
        )}
      </div>

      {addresses.length > 0 && (
        <div className="sm:col-span-2">
          <label className={labelClass}>
            Select your address
          </label>

          <select
            defaultValue=""
            onChange={(event) => {
              const index = Number(event.target.value);

              if (
                event.target.value !== "" &&
                addresses[index]
              ) {
                applyAddress(addresses[index]);
              }
            }}
            className={inputClass}
            disabled={disabled}
          >
            <option value="" disabled>
              Choose an address...
            </option>

            {addresses.map((item, index) => (
              <option key={index} value={index}>
                {[item.line_1, item.line_2, item.post_town]
                  .filter(Boolean)
                  .join(", ")}
              </option>
            ))}
          </select>
        </div>
      )}

      <div className="sm:col-span-2">
        <label className={labelClass}>
          Street address <span className="text-[#9A6426]">*</span>
        </label>

        <input
          type="text"
          value={address}
          onChange={(event) =>
            onChange({ address: event.target.value })
          }
          className={inputClass}
          placeholder="Building number and street name"
          disabled={disabled}
        />
      </div>

      <div>
        <label className={labelClass}>
          Town / City <span className="text-[#9A6426]">*</span>
        </label>

        <input
          type="text"
          value={city}
          onChange={(event) =>
            onChange({ city: event.target.value })
          }
          className={inputClass}
          placeholder="e.g. London"
          disabled={disabled}
        />
      </div>

      <div>
        <label className={labelClass}>Postcode confirmation</label>

        <div className="flex min-h-[46px] items-center gap-2 rounded-xl border border-[#E6DDCA] bg-[#FAF8F3] px-4 py-3">
          <MapPinIcon className="h-4 w-4 flex-shrink-0 text-[#9A6426]" />

          <span className="text-sm font-medium text-[#74664F]">
            {postalCode || "Your postcode"}
          </span>

          {address && city && (
            <CheckCircleIcon className="ml-auto h-4 w-4 text-emerald-600" />
          )}
        </div>
      </div>
    </>
  );
}

/* ------------------------------------------------------------------ */
/* Step 2 — Plan selection                                             */
/* ------------------------------------------------------------------ */

function PlanSelection({
  plans,
  selectedPlanId,
  defaultPlanId,
  onSelectPlan,
  loading,
  onBack,
}: {
  plans: Plan[];
  selectedPlanId: number | null;
  defaultPlanId: number | null;
  onSelectPlan: (id: number) => void;
  loading: boolean;
  onBack: () => void;
}) {
  if (loading) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center">
        <Spinner large />

        <p className="mt-4 text-sm font-semibold text-[#302719]">
          Loading subscription plans
        </p>

        <p className="mt-1 text-xs text-[#81745F]">
          Finding the available options for your salon...
        </p>
      </div>
    );
  }

  if (plans.length === 0) {
    return (
      <div className="flex min-h-[320px] flex-col items-center justify-center text-center">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#F8F3E8] text-[#9A6426]">
          <CreditCardIcon className="h-7 w-7" />
        </div>

        <h3 className="mt-4 text-base font-bold text-[#302719]">
          No plans available
        </h3>

        <p className="mt-2 max-w-sm text-xs leading-relaxed text-[#81745F]">
          We could not find any available subscription plans.
          Please try again later.
        </p>

        <button
          type="button"
          onClick={onBack}
          className={`${secondaryButtonClass} mt-5`}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to business details
        </button>
      </div>
    );
  }

  const effectivePlanId = selectedPlanId ?? defaultPlanId;

  const getFeatures = (plan: Plan): string[] => {
    const features: string[] = [];

    if (plan.maxBookingsPerMonth > 0) {
      features.push(
        `${plan.maxBookingsPerMonth} bookings per month`
      );
    } else if (plan.maxBookingsPerMonth === 0) {
      features.push("Unlimited bookings");
    }

    if (plan.maxServices > 0) {
      features.push(`${plan.maxServices} active services`);
    } else if (plan.maxServices === 0) {
      features.push("Unlimited services");
    }

    if (plan.onlineBooking) {
      features.push("Online booking");
    }

    if (plan.analytics) {
      features.push("Revenue analytics");
    }

    if (plan.prioritySupport) {
      features.push("Priority support");
    }

    if (plan.customBranding) {
      features.push("Custom branding");
    }

    if (plan.trialDays > 0) {
      features.push(`${plan.trialDays}-day free trial`);
    }

    return features;
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-end">
        <div>
          <h3 className="text-sm font-bold text-[#302719]">
            Available subscription plans
          </h3>

          <p className="mt-1 text-xs text-[#81745F]">
            Select a plan to continue with your registration.
          </p>
        </div>

        <p className="text-[10px] font-medium text-[#9A6426]">
          {plans.length} plan{plans.length === 1 ? "" : "s"} available
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
        {plans.map((plan) => {
          const active = effectivePlanId === plan.id;
          const isExplicit = selectedPlanId === plan.id;
          const isFree =
            plan.trialDays > 0 || plan.monthlyPrice === 0;

          const features = getFeatures(plan);

          return (
            <button
              key={plan.id}
              type="button"
              onClick={() => onSelectPlan(plan.id)}
              disabled={loading}
              aria-pressed={active}
              className={`relative flex min-h-[350px] flex-col overflow-hidden rounded-2xl border p-5 text-left transition-all duration-200 disabled:cursor-wait ${
                active
                  ? "border-[#9A6426] bg-[#FBF7EE] shadow-[0_8px_24px_rgba(154,100,38,0.12)] ring-1 ring-[#9A6426]/20"
                  : "border-[#E6DDCA] bg-white hover:-translate-y-0.5 hover:border-[#C9B58F] hover:shadow-md"
              }`}
            >
              {active && (
                <div className="absolute inset-x-0 top-0 h-1 bg-[#9A6426]" />
              )}

              {plan.popular && (
                <span className="absolute right-3 top-3 rounded-full bg-[#F0E3C7] px-2.5 py-1 text-[9px] font-bold uppercase tracking-wider text-[#80521F]">
                  Popular
                </span>
              )}

              <div className="flex w-full items-start justify-between gap-3">
                <div className="min-w-0">
                  <h3 className="text-base font-extrabold text-[#302719]">
                    {plan.name}
                  </h3>

                  {plan.description && (
                    <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
                      {plan.description}
                    </p>
                  )}
                </div>

                <div
                  className={`flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full border ${
                    active
                      ? "border-[#9A6426] bg-[#9A6426] text-white"
                      : "border-[#D8CEBC] text-transparent"
                  }`}
                >
                  <CheckIcon className="h-3.5 w-3.5" />
                </div>
              </div>

              <div className="my-6">
                <div className="flex items-baseline gap-1">
                  <span className="text-3xl font-extrabold tracking-tight text-[#302719]">
                    {isFree
                      ? "Free"
                      : `£${plan.monthlyPrice}`}
                  </span>

                  {!isFree && (
                    <span className="text-xs text-[#81745F]">
                      / month
                    </span>
                  )}
                </div>

                {isFree && plan.trialDays > 0 && (
                  <p className="mt-1 text-xs font-semibold text-[#9A6426]">
                    {plan.trialDays} days included
                  </p>
                )}

                {!isFree && plan.yearlyPrice > 0 && (
                  <p className="mt-1 text-xs text-[#81745F]">
                    Or £{plan.yearlyPrice} per year
                  </p>
                )}
              </div>

              <div className="mb-4 h-px w-full bg-[#EDE5D5]" />

              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.12em] text-[#74664F]">
                What&apos;s included
              </p>

              <ul className="w-full flex-1 space-y-3">
                {features.map((feature) => (
                  <li
                    key={feature}
                    className="flex items-start gap-2.5 text-xs text-[#5F5545]"
                  >
                    <CheckCircleIcon className="mt-0.5 h-4 w-4 flex-shrink-0 text-[#9A6426]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-5 w-full border-t border-[#EDE5D5] pt-4">
                <span
                  className={`flex items-center justify-center gap-2 text-xs font-bold ${
                    active
                      ? "text-[#9A6426]"
                      : "text-[#81745F]"
                  }`}
                >
                  {active ? (
                    <>
                      <CheckCircleIcon className="h-4 w-4" />
                      {isExplicit ? "Selected plan" : "Current plan"}
                    </>
                  ) : (
                    "Select this plan"
                  )}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-[#EDE5D5] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          className={secondaryButtonClass}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back
        </button>

        <button
          type="button"
          onClick={() => {
            if (effectivePlanId) {
              onSelectPlan(effectivePlanId);
            }
          }}
          disabled={!effectivePlanId || loading}
          className={primaryButtonClass}
        >
          {loading ? (
            <>
              <Spinner />
              Saving selection...
            </>
          ) : (
            <>
              Continue with selected plan
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 3 — Payment                                                    */
/* ------------------------------------------------------------------ */

function PaymentStep({
  selectedPlan,
  onPay,
  loading,
  onBack,
}: {
  selectedPlan?: Plan;
  onPay: () => void;
  loading: boolean;
  onBack: () => void;
}) {
  if (!selectedPlan) {
    return (
      <div className="rounded-2xl border border-[#E6DDCA] bg-[#FAF8F3] p-6 text-center">
        <p className="text-sm font-semibold text-[#302719]">
          No subscription plan selected
        </p>

        <button
          type="button"
          onClick={onBack}
          className={`${secondaryButtonClass} mt-4`}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Choose a plan
        </button>
      </div>
    );
  }

  const features = [
    selectedPlan.maxBookingsPerMonth > 0
      ? `${selectedPlan.maxBookingsPerMonth} bookings per month`
      : selectedPlan.maxBookingsPerMonth === 0
      ? "Unlimited bookings"
      : null,
    selectedPlan.maxServices > 0
      ? `${selectedPlan.maxServices} active services`
      : selectedPlan.maxServices === 0
      ? "Unlimited services"
      : null,
    selectedPlan.onlineBooking ? "Online booking" : null,
    selectedPlan.analytics ? "Revenue analytics" : null,
    selectedPlan.prioritySupport ? "Priority support" : null,
    selectedPlan.customBranding ? "Custom branding" : null,
  ].filter(Boolean) as string[];

  return (
    <div className="space-y-6">
      {/* Order summary */}
      <div className="overflow-hidden rounded-2xl border border-[#E6DDCA]">
        <div className="flex items-center justify-between border-b border-[#EDE5D5] bg-[#FAF8F3] px-5 py-4">
          <div>
            <p className="text-xs font-bold text-[#302719]">
              Subscription summary
            </p>

            <p className="mt-1 text-[10px] text-[#81745F]">
              Review your selected plan before proceeding.
            </p>
          </div>

          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-white text-[#9A6426]">
            <CreditCardIcon className="h-5 w-5" />
          </div>
        </div>

        <div className="p-5">
          <div className="flex items-start justify-between gap-4">
            <div className="min-w-0">
              <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A6426]">
                Selected plan
              </p>

              <h3 className="mt-1 text-lg font-extrabold text-[#302719]">
                {selectedPlan.name}
              </h3>

              {selectedPlan.description && (
                <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
                  {selectedPlan.description}
                </p>
              )}
            </div>

            <div className="flex-shrink-0 text-right">
              <p className="text-2xl font-extrabold text-[#302719]">
                £{selectedPlan.monthlyPrice}
              </p>

              <p className="text-[10px] text-[#81745F]">
                per month
              </p>
            </div>
          </div>

          {selectedPlan.yearlyPrice > 0 && (
            <p className="mt-3 text-xs text-[#81745F]">
              Annual option: £{selectedPlan.yearlyPrice} per year.
            </p>
          )}

          {features.length > 0 && (
            <div className="mt-6 border-t border-[#EDE5D5] pt-5">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-wider text-[#74664F]">
                Included in your plan
              </p>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {features.map((feature) => (
                  <div
                    key={feature}
                    className="flex items-center gap-2 text-xs text-[#5F5545]"
                  >
                    <CheckCircleIcon className="h-4 w-4 flex-shrink-0 text-[#9A6426]" />
                    {feature}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Payment security */}
      <div className="flex items-start gap-4 rounded-2xl border border-[#E6DDCA] bg-[#FAF8F3] p-5">
        <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0E3C7] text-[#9A6426]">
          <ShieldCheckIcon className="h-5 w-5" />
        </div>

        <div>
          <p className="text-sm font-bold text-[#302719]">
            Secure checkout with Stripe
          </p>

          <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
            Your payment is processed through Stripe&apos;s secure
            checkout. KrownBraids does not directly handle or store
            your card details.
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="flex flex-col-reverse gap-3 border-t border-[#EDE5D5] pt-6 sm:flex-row sm:items-center sm:justify-between">
        <button
          type="button"
          onClick={onBack}
          disabled={loading}
          className={secondaryButtonClass}
        >
          <ArrowLeftIcon className="h-4 w-4" />
          Back to plans
        </button>

        <button
          type="button"
          onClick={onPay}
          disabled={loading}
          className={primaryButtonClass}
        >
          {loading ? (
            <>
              <Spinner />
              Preparing checkout...
            </>
          ) : (
            <>
              <LockClosedIcon className="h-4 w-4" />
              Continue to secure payment
              <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Step 4 — Review                                                     */
/* ------------------------------------------------------------------ */

function ReviewStep({
  isTrial,
  planName,
  trialDays,
}: {
  isTrial: boolean;
  planName: string;
  trialDays: number;
}) {
  const router = useRouter();

  return (
    <div className="mx-auto max-w-xl py-5 text-center">
      <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border border-[#D9C49A] bg-[#F8F3E8]">
        <div className="flex h-14 w-14 items-center justify-center rounded-full bg-[#9A6426] text-white shadow-lg shadow-[#9A6426]/20">
          <CheckCircleIcon className="h-8 w-8" />
        </div>
      </div>

      <p className="mt-6 text-[10px] font-bold uppercase tracking-[0.2em] text-[#9A6426]">
        Registration submitted
      </p>

      <h2 className="mt-2 text-2xl font-extrabold tracking-tight text-[#302719]">
        {isTrial ? "Your free plan is selected" : "Payment received"}
      </h2>

      <p className="mx-auto mt-3 max-w-md text-sm leading-relaxed text-[#81745F]">
        Your salon registration has been completed successfully.
        Our team will review your business information before your
        salon becomes active.
      </p>

      {/* Status */}
      <div className="mt-8 rounded-2xl border border-[#E6DDCA] bg-[#FAF8F3] p-5 text-left">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F0E3C7] text-[#9A6426]">
            <ClockIcon className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-bold text-[#302719]">
              Pending approval
            </p>

            <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
              Our team is reviewing your business details. You will
              receive an email notification when your salon
              application has been reviewed.
            </p>
          </div>
        </div>
      </div>

      {/* Plan confirmation */}
      <div className="mt-4 rounded-2xl border border-[#DCD0B8] bg-white p-5 text-left">
        <div className="flex items-start gap-4">
          <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-xl bg-[#F8F3E8] text-[#9A6426]">
            <CheckCircleIcon className="h-5 w-5" />
          </div>

          <div>
            <p className="text-sm font-bold text-[#302719]">
              {isTrial ? "Plan selected" : "Payment confirmed"}
            </p>

            <p className="mt-1 text-xs leading-relaxed text-[#81745F]">
              {isTrial
                ? `${planName} has been selected${
                    trialDays > 0
                      ? ` with a ${trialDays}-day trial period`
                      : ""
                  }.`
                : `Your ${planName} subscription payment has been confirmed.`}
            </p>
          </div>
        </div>
      </div>

      {/* Next steps */}
      <div className="mt-7 text-left">
        <h3 className="text-xs font-bold uppercase tracking-wider text-[#74664F]">
          What happens next?
        </h3>

        <div className="mt-4 space-y-4">
          {[
            {
              number: "01",
              title: "Application review",
              description:
                "Our team checks your salon information.",
            },
            {
              number: "02",
              title: "Approval notification",
              description:
                "You receive an update when your application is reviewed.",
            },
            {
              number: "03",
              title: "Start managing your salon",
              description:
                "Once approved, you can access your salon management features.",
            },
          ].map((item) => (
            <div key={item.number} className="flex gap-3">
              <div className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-[#F0E3C7] text-[10px] font-bold text-[#80521F]">
                {item.number}
              </div>

              <div>
                <p className="text-xs font-bold text-[#302719]">
                  {item.title}
                </p>

                <p className="mt-1 text-[11px] text-[#81745F]">
                  {item.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => router.push("/pending")}
          className={`${primaryButtonClass} flex-1`}
        >
          View application status
          <ArrowRightIcon className="h-4 w-4" />
        </button>

        <a
          href="mailto:support@krownbraids.com"
          className={`${secondaryButtonClass} flex-1`}
        >
          Contact support
        </a>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Shared spinner                                                      */
/* ------------------------------------------------------------------ */

function Spinner({ large = false }: { large?: boolean }) {
  return (
    <span
      className={`inline-block animate-spin rounded-full border-2 border-current/20 border-t-current ${
        large ? "h-8 w-8" : "h-4 w-4"
      }`}
      aria-hidden="true"
    />
  );
}
