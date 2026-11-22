
"use client";

import { useEffect, useState, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Image from "next/image";

import {
  CheckCircleIcon,
  XCircleIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  ClockIcon,
  CreditCardIcon,
} from "@heroicons/react/24/outline";

/* ------------------------------------------------------------------ */
/* Types                                                               */
/* ------------------------------------------------------------------ */

type PaymentStatus = "processing" | "success" | "error";

/* ------------------------------------------------------------------ */
/* Payment callback content                                            */
/* ------------------------------------------------------------------ */

function PaymentCallbackContent() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [status, setStatus] = useState<PaymentStatus>("processing");
  const [message, setMessage] = useState("Verifying your payment...");
  const [redirectMessage, setRedirectMessage] = useState(
    "Please wait while we confirm your transaction."
  );

  const queryString = searchParams.toString();

  useEffect(() => {
    let active = true;
    let redirectTimer: ReturnType<typeof setTimeout> | null = null;

    const scheduleRedirect = (path: string, delay: number) => {
      if (!active) return;

      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }

      redirectTimer = setTimeout(() => {
        if (active) {
          router.push(path);
        }
      }, delay);
    };

    const showError = (
      errorMessage: string,
      redirectPath = "/dashboard/setup",
      redirectText = "Returning to your salon setup..."
    ) => {
      if (!active) return;

      setStatus("error");
      setMessage(errorMessage);
      setRedirectMessage(redirectText);

      scheduleRedirect(redirectPath, 5000);
    };

    const verifyPayment = async () => {
      try {
        const token = localStorage.getItem("adminToken");

        if (!token) {
          showError(
            "Your session has expired. Please sign in again.",
            "/login",
            "Redirecting you to sign in..."
          );
          return;
        }

        const params = new URLSearchParams(queryString);

        let checkoutId = params.get("checkoutId");

        const statusParam = params.get("status");
        const salonIdParam = params.get("salonId");
        const planIdParam = params.get("planId");
        const sessionId = params.get("sessionId");

        if (!checkoutId) {
          checkoutId = localStorage.getItem("checkoutId");
        }

        if (!checkoutId && sessionId) {
          checkoutId = sessionId;
        }

        // Handle cancelled checkout.
        if (
          statusParam === "cancel" ||
          statusParam === "CANCELLED"
        ) {
          showError(
            "Your payment was cancelled. No payment confirmation was received."
          );
          return;
        }

        if (!checkoutId) {
          showError(
            "We couldn't find a payment reference. Please return to setup or contact support."
          );
          return;
        }

        setMessage("Checking your transaction with our payment provider...");

        const response = await fetch(
          `/api/auth/payment/verify/${encodeURIComponent(checkoutId)}`,
          {
            method: "GET",
            headers: {
              Authorization: `Bearer ${token}`,
            },
            cache: "no-store",
          }
        );

        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          throw new Error(
            data.message || "We couldn't verify your payment."
          );
        }

        const paymentStatus = String(data.status || "").toUpperCase();

        const isPaid =
          data.success === true ||
          data.paid === true ||
          [
            "SUCCESS",
            "PAID",
            "PAYMENT_RECEIVED",
            "COMPLETED",
          ].includes(paymentStatus);

        if (!isPaid) {
          const statusDescription = data.status || "Pending";

          showError(
            `Your payment has not been confirmed yet. Current status: ${statusDescription}. You can return to setup and check again.`
          );
          return;
        }

        if (!active) return;

        setStatus("success");
        setMessage("Your payment has been successfully verified.");
        setRedirectMessage("Taking you to your application status...");

        const salonId =
          salonIdParam || localStorage.getItem("setupSalonId");

        const planId =
          planIdParam || localStorage.getItem("setupSelectedPlanId");

        // Update onboarding after successful payment verification.
        try {
          const onboardingResponse = await fetch(
            "/api/auth/business/salons/onboarding",
            {
              method: "PUT",
              headers: {
                "Content-Type": "application/json",
                Authorization: `Bearer ${token}`,
              },
              body: JSON.stringify({
                salonId,
                step: "COMPLETED",
                completed: true,
                selectedPlanId: planId ? Number(planId) : null,
              }),
            }
          );

          if (!onboardingResponse.ok) {
            console.warn(
              "Payment was verified, but onboarding update was unsuccessful."
            );
          }
        } catch (error) {
          console.warn("Failed to update onboarding:", error);
        }

        if (!active) return;

        localStorage.setItem("setupStep", "3");
        localStorage.setItem("paymentStatus", "success");
        localStorage.removeItem("checkoutId");

        scheduleRedirect("/pending", 2500);
      } catch (error) {
        console.error("Payment verification error:", error);

        showError(
          error instanceof Error
            ? error.message
            : "We couldn't verify your payment. Please try again."
        );
      }
    };

    verifyPayment();

    return () => {
      active = false;

      if (redirectTimer) {
        clearTimeout(redirectTimer);
      }
    };
  }, [queryString, router]);

  /* ---------------------------------------------------------------- */
  /* Render                                                            */
  /* ---------------------------------------------------------------- */

  return (
    <main className="min-h-screen bg-[#E9D9A9] px-4 py-8 sm:px-6 flex items-center justify-center">
      <div className="w-full max-w-5xl">
        <div className="grid overflow-hidden rounded-[28px] bg-[#FFFEFB] shadow-[0_24px_80px_rgba(75,55,20,0.14)] lg:grid-cols-[0.9fr_1.1fr]">

          {/* -------------------------------------------------------- */}
          {/* Brand panel                                               */}
          {/* -------------------------------------------------------- */}

          <section className="relative hidden min-h-[620px] flex-col justify-between overflow-hidden bg-[#302719] p-10 lg:flex">
            <div className="pointer-events-none absolute -right-24 -top-24 h-80 w-80 rounded-full bg-[#B58A4A]/15 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 h-80 w-80 rounded-full bg-[#D6B77D]/10 blur-3xl" />

            <div className="relative z-10">
              <Image
                src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                alt="KrownBraids"
                width={220}
                height={80}
                priority
                className="h-auto w-48 object-contain"
              />

              <div className="mt-20">
                <span className="inline-flex items-center gap-2 rounded-full border border-[#D6B77D]/25 bg-[#D6B77D]/10 px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] text-[#E7CC9B]">
                  <ShieldCheckIcon className="h-3.5 w-3.5" />
                  Secure checkout
                </span>

                <h1 className="mt-6 max-w-sm text-4xl font-semibold leading-tight tracking-tight text-[#FFFEFB]">
                  Almost there.
                  <span className="block text-[#D6B77D]">
                    Your salon journey starts here.
                  </span>
                </h1>

                <p className="mt-5 max-w-sm text-sm leading-7 text-white/55">
                  We securely verify your payment before completing your
                  salon registration. Your application will then move
                  forward for review.
                </p>
              </div>
            </div>

            <div className="relative z-10 border-t border-white/10 pt-6">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-[#D6B77D]/20 bg-[#D6B77D]/10">
                  <CreditCardIcon className="h-5 w-5 text-[#D6B77D]" />
                </div>

                <div>
                  <p className="text-sm font-medium text-white/85">
                    Payment verification
                  </p>
                  <p className="mt-0.5 text-xs text-white/40">
                    Protected payment processing
                  </p>
                </div>
              </div>

              <p className="mt-8 text-[10px] uppercase tracking-[0.2em] text-white/25">
                KrownBraids · Secure salon onboarding
              </p>
            </div>
          </section>

          {/* -------------------------------------------------------- */}
          {/* Status panel                                              */}
          {/* -------------------------------------------------------- */}

          <section className="flex min-h-[540px] flex-col justify-center px-6 py-12 sm:px-12 lg:px-14">
            {/* Mobile logo */}
            <div className="mb-12 flex justify-center lg:hidden">
              <Image
                src="/assets/img/Krownbraids Crowned Beauty Logo.png"
                alt="KrownBraids"
                width={190}
                height={70}
                priority
                className="h-auto w-44 object-contain"
              />
            </div>

            <div className="mx-auto w-full max-w-md text-center">

              {/* Processing */}
              {status === "processing" && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#E6DDCA] bg-[#F8F4E9]">
                    <div className="h-9 w-9 animate-spin rounded-full border-[3px] border-[#D6B77D]/30 border-t-[#9A6426]" />
                  </div>

                  <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#9A6426]">
                    Payment verification
                  </p>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#302719] sm:text-3xl">
                    Verifying your payment
                  </h2>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#81745F]">
                    {message}
                  </p>

                  <div className="mt-8 rounded-2xl border border-[#EDE5D5] bg-[#FAF8F2] p-4 text-left">
                    <div className="flex items-start gap-3">
                      <ClockIcon className="mt-0.5 h-5 w-5 flex-shrink-0 text-[#9A6426]" />

                      <div>
                        <p className="text-sm font-semibold text-[#493A27]">
                          Please wait
                        </p>
                        <p className="mt-1 text-xs leading-5 text-[#81745F]">
                          Keep this page open while we confirm your
                          transaction. This should only take a moment.
                        </p>
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Success */}
              {status === "success" && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#D9E8D9] bg-[#F0F7EF]">
                    <CheckCircleIcon className="h-10 w-10 text-[#477B4B]" />
                  </div>

                  <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#477B4B]">
                    Transaction confirmed
                  </p>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#302719] sm:text-3xl">
                    Payment received
                  </h2>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#81745F]">
                    {message}
                  </p>

                  <div className="mt-8 rounded-2xl border border-[#D9E8D9] bg-[#F5F9F3] p-5 text-left">
                    <div className="flex items-center gap-3">
                      <CheckCircleIcon className="h-5 w-5 text-[#477B4B]" />

                      <p className="text-sm font-semibold text-[#385D3B]">
                        Payment successfully verified
                      </p>
                    </div>

                    <p className="mt-2 pl-8 text-xs leading-5 text-[#668168]">
                      Your registration is moving to the next stage.
                      You can check your application status shortly.
                    </p>
                  </div>

                  <div className="mt-7 flex items-center justify-center gap-2 text-sm font-medium text-[#9A6426]">
                    <span>{redirectMessage}</span>
                    <ArrowRightIcon className="h-4 w-4 animate-pulse" />
                  </div>
                </>
              )}

              {/* Error */}
              {status === "error" && (
                <>
                  <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-3xl border border-[#F0D8D3] bg-[#FBF1EF]">
                    <XCircleIcon className="h-10 w-10 text-[#B45B4C]" />
                  </div>

                  <p className="mt-8 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#B45B4C]">
                    Payment status
                  </p>

                  <h2 className="mt-3 text-2xl font-semibold tracking-tight text-[#302719] sm:text-3xl">
                    Payment not confirmed
                  </h2>

                  <p className="mx-auto mt-3 max-w-sm text-sm leading-6 text-[#81745F]">
                    {message}
                  </p>

                  <div className="mt-8 rounded-2xl border border-[#F0D8D3] bg-[#FBF5F2] p-4 text-left">
                    <p className="text-sm font-semibold text-[#8D4C40]">
                      What happens next?
                    </p>

                    <p className="mt-1 text-xs leading-5 text-[#9B6C62]">
                      You can return to your setup page to check your
                      payment status or retry the payment if necessary.
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => router.push("/dashboard/setup")}
                    className="mt-7 flex w-full items-center justify-center gap-2 rounded-xl bg-[#9A6426] px-5 py-3.5 text-sm font-semibold text-white transition hover:bg-[#80521F] focus:outline-none focus:ring-4 focus:ring-[#9A6426]/20"
                  >
                    Return to salon setup
                    <ArrowRightIcon className="h-4 w-4" />
                  </button>

                  <p className="mt-4 text-xs text-[#A69A84]">
                    {redirectMessage}
                  </p>
                </>
              )}
            </div>

            <div className="mt-auto pt-12 text-center">
              <div className="flex items-center justify-center gap-2 text-[10px] font-medium uppercase tracking-[0.16em] text-[#A69A84]">
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                Secure payment · KrownBraids
              </div>
            </div>
          </section>
        </div>

        <p className="mt-6 text-center text-[10px] font-medium uppercase tracking-[0.16em] text-[#806D49]">
          KrownBraids · {new Date().getFullYear()}
        </p>
      </div>
    </main>
  );
}

/* ------------------------------------------------------------------ */
/* Page wrapper                                                        */
/* ------------------------------------------------------------------ */

export default function PaymentCallback() {
  return (
    <Suspense
      fallback={
        <main className="flex min-h-screen items-center justify-center bg-[#E9D9A9] px-4">
          <div className="w-full max-w-md rounded-3xl border border-[#E6DDCA] bg-[#FFFEFB] px-8 py-12 text-center shadow-xl">
            <div className="mx-auto h-10 w-10 animate-spin rounded-full border-[3px] border-[#D6B77D]/30 border-t-[#9A6426]" />

            <p className="mt-5 text-sm font-medium text-[#74664F]">
              Loading payment confirmation...
            </p>
          </div>
        </main>
      }
    >
      <PaymentCallbackContent />
    </Suspense>
  );
}
