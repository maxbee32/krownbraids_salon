
"use client";

import { useCallback, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Image from "next/image";

import {
  ExclamationTriangleIcon,
  ArrowLeftIcon,
  ArrowPathIcon,
  EnvelopeIcon,
  ShieldCheckIcon,
  XCircleIcon,
  CheckCircleIcon,
  BuildingStorefrontIcon,
  CalendarDaysIcon,
  DocumentTextIcon,
} from "@heroicons/react/24/outline";

interface SalonInfo {
  id: number;
  name: string;
  rejectionReason?: string | null;
  rejectedAt?: string | null;
}

export default function RejectedPage() {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [salon, setSalon] = useState<SalonInfo | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [retrying, setRetrying] = useState(false);

  const loadApplication = useCallback(async () => {
    setLoading(true);
    setError(null);

    try {
      const token = localStorage.getItem("adminToken");

      if (!token) {
        router.replace("/login");
        return;
      }

      // Retrieve the onboarding record.
      const onboardingRes = await fetch(
        "/api/auth/business/salons/onboarding",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!onboardingRes.ok) {
        throw new Error("Could not load your application.");
      }

      const onboarding = await onboardingRes.json();
      const salonId = onboarding.salonId || onboarding.id;

      if (!salonId) {
        router.replace("/dashboard");
        return;
      }

      // Retrieve the complete salon record.
      const salonRes = await fetch(
        `/api/auth/business/salons/${encodeURIComponent(String(salonId))}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (!salonRes.ok) {
        throw new Error("Could not load your salon information.");
      }

      const data = await salonRes.json();
      const full = data.data || data;

      setSalon({
        id: full.id,
        name: full.name || "Your salon",
        rejectionReason: full.rejectionReason ?? null,
        rejectedAt: full.rejectedAt ?? null,
      });
    } catch (err) {
      console.error("Failed to load rejected application:", err);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong while loading your application."
      );
    } finally {
      setLoading(false);
      setRetrying(false);
    }
  }, [router]);

  useEffect(() => {
    const pending = window.setTimeout(loadApplication, 0);
    return () => window.clearTimeout(pending);
  }, [loadApplication]);

  const handleRetry = () => {
    setRetrying(true);
    loadApplication();
  };

  const handleLogout = () => {
    localStorage.removeItem("adminToken");
    localStorage.removeItem("adminData");

    router.replace("/login");
  };

  const formattedRejectionDate = salon?.rejectedAt
    ? new Date(salon.rejectedAt).toLocaleDateString("en-GB", {
        day: "numeric",
        month: "long",
        year: "numeric",
      })
    : null;

  const hasValidRejectionDate =
    formattedRejectionDate &&
    !Number.isNaN(new Date(salon!.rejectedAt!).getTime());

  const rejectionReason =
    salon?.rejectionReason?.trim() ||
    "No specific reason was provided. Please contact our support team for further clarification about your application.";

  // --------------------------------------------------
  // Loading
  // --------------------------------------------------

  if (loading) {
    return (
      <main className="min-h-screen bg-[#E9D9A9] flex items-center justify-center px-5 py-10">
        <div className="w-full max-w-md bg-[#FFFEFB] border border-[#E6DDCA] rounded-[28px] shadow-xl shadow-[#6B5127]/10 p-10 text-center">
          <Image
            src="/assets/img/Krownbraids Crowned Beauty Logo.png"
            alt="KrownBraids"
            width={190}
            height={75}
            priority
            className="w-auto h-16 object-contain mx-auto mb-8"
          />

          <div className="w-14 h-14 mx-auto rounded-full bg-[#F5EBD5] flex items-center justify-center mb-5">
            <ArrowPathIcon className="w-7 h-7 text-[#9A6426] animate-spin" />
          </div>

          <h1 className="text-lg font-bold text-[#302719]">
            Loading your application
          </h1>

          <p className="text-sm text-[#81745F] mt-2">
            Please wait while we retrieve your application details.
          </p>
        </div>
      </main>
    );
  }

  // --------------------------------------------------
  // Error
  // --------------------------------------------------

  if (error) {
    return (
      <main className="relative min-h-screen bg-[#E9D9A9] flex items-center justify-center px-5 py-10 overflow-hidden">
        <div className="pointer-events-none absolute -top-32 -left-28 w-96 h-96 rounded-full bg-white/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-[#D6B77D]/35 blur-3xl" />

        <section className="relative w-full max-w-md bg-[#FFFEFB] border border-[#E6DDCA] rounded-[28px] shadow-xl shadow-[#6B5127]/10 p-7 sm:p-10 text-center">
          <Image
            src="/assets/img/Krownbraids Crowned Beauty Logo.png"
            alt="KrownBraids"
            width={190}
            height={75}
            priority
            className="w-auto h-16 object-contain mx-auto mb-8"
          />

          <div className="w-16 h-16 rounded-full bg-[#FBEDEC] border border-[#F0D5D1] flex items-center justify-center mx-auto mb-5">
            <XCircleIcon className="w-8 h-8 text-[#B65D50]" />
          </div>

          <h1 className="text-xl font-bold text-[#302719]">
            We couldn&apos;t load your application
          </h1>

          <p className="text-sm text-[#81745F] mt-3 leading-relaxed">
            {error}
          </p>

          <button
            type="button"
            onClick={handleRetry}
            disabled={retrying}
            className="mt-7 w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[#9A6426] hover:bg-[#80521F] text-white font-semibold text-sm py-3.5 px-5 transition-colors disabled:opacity-60"
          >
            <ArrowPathIcon
              className={`w-4 h-4 ${retrying ? "animate-spin" : ""}`}
            />
            {retrying ? "Trying again..." : "Try again"}
          </button>

          <button
            type="button"
            onClick={handleLogout}
            className="mt-4 text-xs font-medium text-[#81745F] hover:text-[#302719] transition-colors"
          >
            Sign out
          </button>
        </section>
      </main>
    );
  }

  // --------------------------------------------------
  // Rejected application
  // --------------------------------------------------

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#E9D9A9] flex items-center justify-center px-4 py-10 sm:px-6">
      {/* Decorative background */}
      <div className="pointer-events-none absolute -top-32 -left-28 w-96 h-96 rounded-full bg-white/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-24 w-[30rem] h-[30rem] rounded-full bg-[#D6B77D]/35 blur-3xl" />

      <div className="relative w-full max-w-[650px]">
        {/* Brand */}
        <header className="flex flex-col items-center mb-7">
          <Image
            src="/assets/img/Krownbraids Crowned Beauty Logo.png"
            alt="KrownBraids"
            width={220}
            height={85}
            priority
            className="w-auto h-[76px] object-contain"
          />

          <span className="mt-3 text-[10px] font-bold tracking-[0.28em] uppercase text-[#8A714A]">
            Application update
          </span>
        </header>

        {/* Main card */}
        <section className="relative overflow-hidden rounded-[28px] border border-[#E6DDCA] bg-[#FFFEFB] shadow-[0_25px_70px_rgba(73,53,20,0.13)]">
          <div className="absolute top-0 left-0 right-0 h-1 bg-[#B65D50]" />

          <div className="p-6 sm:p-10">
            {/* Status */}
            <div className="flex justify-center mb-6">
              <div className="w-[76px] h-[76px] rounded-full bg-[#FBEDEC] border border-[#F0D5D1] flex items-center justify-center">
                <ExclamationTriangleIcon className="w-10 h-10 text-[#B65D50]" />
              </div>
            </div>

            {/* Heading */}
            <div className="text-center">
              <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#FBEDEC] text-[#A84E43] text-[10px] font-bold uppercase tracking-[0.13em] mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#B65D50]" />
                Application decision
              </span>

              <h1 className="text-[26px] sm:text-[30px] font-bold tracking-tight text-[#302719]">
                Application not approved
              </h1>

              <p className="text-sm sm:text-[15px] text-[#74664F] mt-3 leading-7 max-w-md mx-auto">
                We were unable to approve{" "}
                <span className="font-semibold text-[#493A25]">
                  {salon?.name || "your salon"}
                </span>{" "}
                at this time. Please review the information below to
                understand the decision and your next steps.
              </p>
            </div>

            {/* Salon information */}
            <div className="mt-8 rounded-2xl border border-[#EDE5D5] bg-[#FAF7F0] p-4 sm:p-5">
              <div className="flex items-center gap-3">
                <div className="w-11 h-11 rounded-xl bg-[#F0E5D0] flex items-center justify-center shrink-0">
                  <BuildingStorefrontIcon className="w-5 h-5 text-[#9A6426]" />
                </div>

                <div className="min-w-0">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-[#9A6426]">
                    Salon application
                  </p>

                  <p className="text-sm font-bold text-[#302719] mt-0.5 truncate">
                    {salon?.name || "Your salon"}
                  </p>

                  {salon?.id && (
                    <p className="text-[11px] text-[#81745F] mt-0.5">
                      Application #{salon.id}
                    </p>
                  )}
                </div>
              </div>
            </div>

            {/* Rejection reason */}
            <div className="mt-5 rounded-2xl border border-[#F0D5D1] bg-[#FDF6F4] p-5 sm:p-6">
              <div className="flex items-center gap-2 mb-3">
                <DocumentTextIcon className="w-5 h-5 text-[#B65D50]" />

                <h2 className="text-xs font-bold uppercase tracking-[0.12em] text-[#A84E43]">
                  Reason for the decision
                </h2>
              </div>

              <p className="text-sm text-[#60443F] leading-7">
                {rejectionReason}
              </p>

              {hasValidRejectionDate && (
                <div className="mt-4 pt-4 border-t border-[#EFDCD7] flex items-center gap-2">
                  <CalendarDaysIcon className="w-4 h-4 text-[#A4776F]" />

                  <p className="text-xs text-[#96736C]">
                    Reviewed on {formattedRejectionDate}
                  </p>
                </div>
              )}
            </div>

            {/* Next steps */}
            <div className="mt-6 rounded-2xl border border-[#EDE5D5] bg-white p-5 sm:p-6">
              <div className="flex items-start gap-3">
                <div className="w-9 h-9 shrink-0 rounded-xl bg-[#F8F0DF] flex items-center justify-center">
                  <ShieldCheckIcon className="w-5 h-5 text-[#9A6426]" />
                </div>

                <div className="flex-1">
                  <h2 className="text-sm font-bold text-[#302719]">
                    What happens next?
                  </h2>

                  <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                    You can take the following steps to address the
                    application decision.
                  </p>

                  <div className="mt-5 space-y-4">
                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 shrink-0 rounded-full bg-[#F0E5D0] text-[#916020] flex items-center justify-center text-[10px] font-bold">
                        1
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#493A25]">
                          Review the reason
                        </p>

                        <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                          Read the decision details above and identify any
                          information that may need clarification.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 shrink-0 rounded-full bg-[#F0E5D0] text-[#916020] flex items-center justify-center text-[10px] font-bold">
                        2
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#493A25]">
                          Contact our team
                        </p>

                        <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                          Ask for clarification or assistance with resolving
                          the issue.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3">
                      <div className="w-6 h-6 shrink-0 rounded-full bg-[#F0E5D0] text-[#916020] flex items-center justify-center text-[10px] font-bold">
                        3
                      </div>

                      <div>
                        <p className="text-xs font-semibold text-[#493A25]">
                          Update your application
                        </p>

                        <p className="text-xs text-[#81745F] mt-1 leading-relaxed">
                          Follow the guidance from our team before making
                          further changes or submitting another application.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Actions */}
            <div className="mt-7 grid grid-cols-1 sm:grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => router.push("/dashboard/support")}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold bg-[#9A6426] hover:bg-[#80521F] text-white transition-colors shadow-sm"
              >
                <EnvelopeIcon className="w-4 h-4" />
                Contact support
              </button>

              <button
                type="button"
                onClick={() => router.push("/dashboard/setup")}
                className="inline-flex items-center justify-center gap-2 rounded-xl px-5 py-3.5 text-sm font-semibold border border-[#E6DDCA] bg-white hover:bg-[#FAF7F0] text-[#74664F] transition-colors"
              >
                <ArrowPathIcon className="w-4 h-4" />
                Update my details
              </button>
            </div>

            {/* Support note */}
            <div className="mt-7 pt-6 border-t border-[#EDE5D5]">
              <div className="flex items-start gap-3">
                <CheckCircleIcon className="w-5 h-5 shrink-0 text-[#8D6A36]" />

                <p className="text-xs text-[#81745F] leading-relaxed">
                  Your application information remains associated with your
                  account. Contact our team if you need help understanding
                  the decision or the next steps.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Footer */}
        <footer className="mt-7 text-center">
          <button
            type="button"
            onClick={handleLogout}
            className="inline-flex items-center gap-2 text-xs font-medium text-[#8A714A] hover:text-[#493A25] transition-colors"
          >
            <ArrowLeftIcon className="w-3.5 h-3.5" />
            Sign out of your account
          </button>

          <p className="text-[10px] text-[#8A714A]/70 mt-5 tracking-[0.18em] uppercase">
            KrownBraids · {new Date().getFullYear()}
          </p>
        </footer>
      </div>
    </main>
  );
}
