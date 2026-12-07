
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  ClockIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ArrowLeftIcon,
  ShieldCheckIcon,
  BuildingStorefrontIcon,
  EnvelopeIcon,
} from "@heroicons/react/24/outline";

type Status =
  | "PENDING_APPROVAL"
  | "REJECTED"
  | "ACTIVE"
  | "UNKNOWN";

const PENDING_STATUSES = [
  "PENDING_APPROVAL",
  "PENDING",
  "REVIEW",
];

const ACTIVE_STATUSES = [
  "ACTIVE",
  "APPROVED",
  "COMPLETED",
];

const REJECTED_STATUSES = [
  "REJECTED",
  "DECLINED",
];

export default function PendingApprovalPage() {
  const router = useRouter();

  const [status, setStatus] = useState<Status>("UNKNOWN");
  const [checking, setChecking] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [salonName, setSalonName] = useState("");
  const [checkError, setCheckError] = useState<string | null>(null);

  const requestInProgress = useRef(false);
  const mountedRef = useRef(true);

  const handleLogout = useCallback(() => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");
    localStorage.removeItem("setupSalonId");
    localStorage.removeItem("setupBusinessData");
    localStorage.removeItem("setupSelectedPlanId");
    localStorage.removeItem("setupStep");
    localStorage.removeItem("paymentStatus");
    localStorage.removeItem("checkoutId");

    router.push("/login");
  }, [router]);

  const checkStatus = useCallback(async () => {
    if (requestInProgress.current) return;

    requestInProgress.current = true;

    if (mountedRef.current) {
      setChecking(true);
      setCheckError(null);
    }

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.push("/login");
        return;
      }

      const onboardingRes = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!mountedRef.current) return;

      if (!onboardingRes.ok) {
        if (onboardingRes.status === 404) {
          router.push("/dashboard/setup");
          return;
        }

        setCheckError(
          "We couldn't load your application. Please try again shortly."
        );
        return;
      }

      const onboarding = await onboardingRes.json();

      const salonId = onboarding.salonId ?? onboarding.id;

      if (!salonId) {
        router.push("/dashboard/setup");
        return;
      }

      const detailsRes = await fetch(
        `/api/auth/business/salons/${encodeURIComponent(String(salonId))}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!mountedRef.current) return;

      if (!detailsRes.ok) {
        setCheckError(
          "We couldn't check your salon's approval status. Please try again."
        );
        return;
      }

      const details = await detailsRes.json();
      const salon = details.data || details;

      if (!mountedRef.current) return;

      setSalonName(salon.name || "");

      const salonStatus = String(salon.status || "").toUpperCase();

      if (ACTIVE_STATUSES.includes(salonStatus)) {
        setStatus("ACTIVE");
        router.push("/dashboard");
      } else if (REJECTED_STATUSES.includes(salonStatus)) {
        setStatus("REJECTED");
      } else if (PENDING_STATUSES.includes(salonStatus)) {
        setStatus("PENDING_APPROVAL");
      } else {
        // Unknown or incomplete application status.
        router.push("/dashboard/setup");
      }
    } catch (error) {
      console.error("Salon status check failed:", error);

      if (mountedRef.current) {
        setCheckError(
          "We couldn't check your status right now. Please try again in a moment."
        );
      }
    } finally {
      requestInProgress.current = false;

      if (mountedRef.current) {
        setChecking(false);
        setInitialLoading(false);
      }
    }
  }, [router]);

  useEffect(() => {
    mountedRef.current = true;

    const pending = window.setTimeout(checkStatus, 0);

    return () => {
      window.clearTimeout(pending);
      mountedRef.current = false;
    };
  }, [checkStatus]);

  // Automatically refresh while the application is awaiting approval.
  useEffect(() => {
    if (
      status === "ACTIVE" ||
      status === "REJECTED"
    ) {
      return;
    }

    const interval = setInterval(() => {
      if (document.visibilityState === "visible") {
        checkStatus();
      }
    }, 60_000);

    return () => clearInterval(interval);
  }, [status, checkStatus]);

  if (initialLoading) {
    return (
      <main className="min-h-screen bg-[#E9D9A9] flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-[#FFFEFB] border border-[#E6DDCA] rounded-[28px] shadow-xl shadow-[#6B5127]/10 p-10 text-center">
          <div className="flex justify-center mb-7">
            <Image
              src="/assets/img/Krownbraids Crowned Beauty Logo.png"
              alt="KrownBraids"
              width={190}
              height={75}
              priority
              className="w-auto h-16 object-contain"
            />
          </div>

          <div className="w-14 h-14 mx-auto rounded-full bg-[#F5EBD5] flex items-center justify-center mb-5">
            <ArrowPathIcon className="w-7 h-7 text-[#9A6426] animate-spin" />
          </div>

          <h1 className="text-xl font-bold text-[#302719]">
            Checking your application
          </h1>

          <p className="text-sm text-[#81745F] mt-2">
            Please wait while we retrieve your salon&apos;s latest status.
          </p>
        </div>
      </main>
    );
  }

  const isRejected = status === "REJECTED";

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#E9D9A9] flex items-center justify-center px-4 py-10 sm:px-6">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-32 -left-28 w-96 h-96 rounded-full bg-white/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-[#D6B77D]/35 blur-3xl" />

      <div className="relative w-full max-w-[540px]">
        {/* Brand */}
        <div className="flex flex-col items-center mb-7">
          <Image
            src="/assets/img/Krownbraids Crowned Beauty Logo.png"
            alt="KrownBraids"
            width={220}
            height={85}
            priority
            className="w-auto h-[76px] object-contain"
          />

          <span className="mt-3 text-[10px] font-bold tracking-[0.28em] uppercase text-[#8A714A]">
            Salon partner application
          </span>
        </div>

        {/* Main card */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#E6DDCA] bg-[#FFFEFB] shadow-[0_25px_70px_rgba(73,53,20,0.13)]">
          <div
            className={`absolute top-0 left-0 right-0 h-1 ${
              isRejected ? "bg-[#B65D50]" : "bg-[#9A6426]"
            }`}
          />

          <div className="p-6 sm:p-10">
            {/* Status icon */}
            <div
              className={`w-[76px] h-[76px] mx-auto rounded-full flex items-center justify-center border mb-6 ${
                isRejected
                  ? "bg-[#FBEDEC] border-[#F0D5D1]"
                  : "bg-[#F8F0DF] border-[#EAD8B4]"
              }`}
            >
              {isRejected ? (
                <XCircleIcon className="w-10 h-10 text-[#B65D50]" />
              ) : (
                <ClockIcon className="w-10 h-10 text-[#9A6426]" />
              )}
            </div>

            {/* Heading */}
            <div className="text-center">
              {isRejected ? (
                <>
                  <span className="inline-flex items-center px-3 py-1 rounded-full bg-[#FBEDEC] text-[#A84E43] text-[10px] font-bold uppercase tracking-[0.13em] mb-4">
                    Application status
                  </span>

                  <h1 className="text-[25px] sm:text-[29px] font-bold tracking-tight text-[#302719]">
                    Application not approved
                  </h1>

                  <p className="mt-3 text-sm sm:text-[15px] leading-7 text-[#74664F] max-w-md mx-auto">
                    Unfortunately, your salon application wasn&apos;t approved.
                    Please contact our support team so we can help you
                    understand the decision and discuss the next steps.
                  </p>
                </>
              ) : (
                <>
                  <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#F8F0DF] text-[#916020] text-[10px] font-bold uppercase tracking-[0.13em] mb-4">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#B9873E] animate-pulse" />
                    Awaiting approval
                  </span>

                  <h1 className="text-[25px] sm:text-[29px] font-bold tracking-tight text-[#302719]">
                    {salonName
                      ? `${salonName} is under review`
                      : "Your salon is under review"}
                  </h1>

                  <p className="mt-3 text-sm sm:text-[15px] leading-7 text-[#74664F] max-w-md mx-auto">
                    Thank you for completing your setup. Your salon
                    application has been submitted and our team is reviewing
                    your business details.
                  </p>
                </>
              )}
            </div>

            {/* Review timeline */}
            {!isRejected && (
              <div className="mt-8 rounded-2xl bg-[#FAF7F0] border border-[#EDE5D5] p-5 sm:p-6">
                <div className="flex items-center justify-between gap-3 mb-5">
                  <h2 className="text-sm font-bold text-[#302719]">
                    Application progress
                  </h2>

                  <span className="text-[10px] font-semibold text-[#9A6426] uppercase tracking-wider">
                    In progress
                  </span>
                </div>

                <div className="space-y-5">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 shrink-0 rounded-full bg-[#EDE5D5] flex items-center justify-center">
                      <CheckCircleIcon className="w-5 h-5 text-[#8D6A36]" />
                    </div>

                    <div className="flex-1 pt-0.5">
                      <p className="text-sm font-semibold text-[#302719]">
                        Registration completed
                      </p>
                      <p className="text-xs text-[#81745F] mt-1">
                        Your salon details have been submitted.
                      </p>
                    </div>

                    <span className="text-[10px] font-semibold text-[#8D6A36]">
                      Done
                    </span>
                  </div>

                  <div className="ml-4 h-5 border-l border-dashed border-[#D8C8A7]" />

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 shrink-0 rounded-full bg-[#F0E1C3] flex items-center justify-center">
                      <ClockIcon className="w-5 h-5 text-[#9A6426]" />
                    </div>

                    <div className="flex-1 pt-0.5">
                      <p className="text-sm font-semibold text-[#302719]">
                        Business verification
                      </p>
                      <p className="text-xs text-[#81745F] mt-1">
                        Our team is reviewing your application.
                      </p>
                    </div>

                    <span className="text-[10px] font-semibold text-[#9A6426]">
                      Current
                    </span>
                  </div>

                  <div className="ml-4 h-5 border-l border-dashed border-[#D8C8A7]" />

                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 shrink-0 rounded-full bg-white border border-[#E6DDCA] flex items-center justify-center">
                      <BuildingStorefrontIcon className="w-4 h-4 text-[#B7A98E]" />
                    </div>

                    <div className="flex-1 pt-0.5">
                      <p className="text-sm font-semibold text-[#74664F]">
                        Salon dashboard access
                      </p>
                      <p className="text-xs text-[#A19580] mt-1">
                        Available once your application is approved.
                      </p>
                    </div>

                    <span className="text-[10px] font-medium text-[#A19580]">
                      Upcoming
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Error */}
            {checkError && (
              <div
                role="alert"
                className="mt-5 rounded-xl border border-[#F0D5D1] bg-[#FDF3F1] p-4"
              >
                <div className="flex items-start gap-2.5">
                  <XCircleIcon className="w-5 h-5 shrink-0 text-[#B65D50] mt-0.5" />

                  <div>
                    <p className="text-xs font-bold text-[#9D463D]">
                      Unable to refresh application status
                    </p>
                    <p className="text-xs text-[#9D625A] mt-1 leading-relaxed">
                      {checkError}
                    </p>
                  </div>
                </div>
              </div>
            )}

            {/* Actions */}
            <div className="mt-7 flex flex-col sm:flex-row gap-3">
              {isRejected ? (
                <>
                  <a
                    href="mailto:support@krownbraids.com"
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] hover:bg-[#80521F] text-white font-semibold text-sm py-3.5 px-5 transition-colors shadow-sm"
                  >
                    <EnvelopeIcon className="w-4 h-4" />
                    Contact support
                  </a>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-white hover:bg-[#FAF7F0] text-[#74664F] font-semibold text-sm py-3.5 px-5 transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Sign out
                  </button>
                </>
              ) : (
                <>
                  <button
                    type="button"
                    onClick={checkStatus}
                    disabled={checking}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] hover:bg-[#80521F] text-white font-semibold text-sm py-3.5 px-5 transition-colors shadow-sm disabled:opacity-60 disabled:cursor-not-allowed"
                  >
                    <ArrowPathIcon
                      className={`w-4 h-4 ${
                        checking ? "animate-spin" : ""
                      }`}
                    />
                    {checking ? "Checking status..." : "Refresh status"}
                  </button>

                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex-1 inline-flex items-center justify-center gap-2 rounded-xl border border-[#E6DDCA] bg-white hover:bg-[#FAF7F0] text-[#74664F] font-semibold text-sm py-3.5 px-5 transition-colors"
                  >
                    <ArrowLeftIcon className="w-4 h-4" />
                    Sign out
                  </button>
                </>
              )}
            </div>

            {/* Reassurance */}
            {!isRejected && (
              <div className="mt-8 pt-6 border-t border-[#EDE5D5] space-y-4">
                <div className="flex items-start gap-3">
                  <CheckCircleIcon className="w-5 h-5 shrink-0 text-[#8D6A36]" />

                  <div>
                    <p className="text-xs font-semibold text-[#493A25]">
                      Your setup is saved
                    </p>
                    <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                      Your business information, selected plan and payment
                      details have been submitted.
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-3">
                  <ShieldCheckIcon className="w-5 h-5 shrink-0 text-[#9A6426]" />

                  <div>
                    <p className="text-xs font-semibold text-[#493A25]">
                      Why do we review salons?
                    </p>
                    <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                      We review salon applications to help maintain a
                      trustworthy experience for salon owners and clients.
                    </p>
                  </div>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-7 text-center">
          <p className="text-[10px] font-semibold tracking-[0.2em] uppercase text-[#8A714A]">
            KrownBraids
          </p>

          <p className="text-[10px] text-[#8A714A]/70 mt-1">
            Salon management, beautifully connected.
          </p>
        </footer>
      </div>
    </main>
  );
}
