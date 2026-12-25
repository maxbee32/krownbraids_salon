// app/api/auth/subscription/change/route.ts
import { NextRequest, NextResponse } from "next/server";

const AUTH_BACKEND = `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/aservice`;
const BUSINESS_BACKEND = `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/bservice`;
const PAYMENT_BACKEND = `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/pservice`;

const NGrok_HEADERS = { "ngrok-skip-browser-warning": "true" } as const;

interface OnboardingDetails {
  salonId?: number;
  id?: number;
}

interface SalonDetails {
  id: number;
  selectedPlanId?: number;
  subscriptionStartDate?: string;
  SubscriptionStartDate?: string;
}

interface CheckoutResponse {
  message?: string;
  error?: string;
  clientSecret?: string;
  client_secret?: string;
  url?: string;
  checkoutUrl?: string;
  sessionId?: string;
  id?: string;
  amount?: number;
}

function unwrap<T>(body: unknown): T {
  if (body && typeof body === "object" && "data" in body && body.data != null) {
    return body.data as T;
  }
  return body as T;
}

async function loadSalonForUser(token: string) {
  const onboardingRes = await fetch(
    `${BUSINESS_BACKEND}/api/v1/auth/business/salons/onboarding`,
    { headers: { Authorization: `Bearer ${token}`, ...NGrok_HEADERS } }
  );

  if (!onboardingRes.ok) {
    // const raw = await onboardingRes.text();
    console.error("[subscription-change] onboarding lookup failed");
    return null;
  }

  const onboarding = unwrap<OnboardingDetails>(await onboardingRes.json());
  const salonId: number | undefined = onboarding?.salonId ?? onboarding?.id;
  if (!salonId) return null;

  const salonRes = await fetch(
    `${BUSINESS_BACKEND}/api/v1/auth/business/salons/${salonId}`,
    { headers: { Authorization: `Bearer ${token}`, ...NGrok_HEADERS } }
  );

  if (!salonRes.ok) {
    // const raw = await salonRes.text();
    console.error("[subscription-change] salon lookup failed");
    return null;
  }

  return unwrap<SalonDetails>(await salonRes.json());
}

export async function POST(request: NextRequest) {
  try {
    const token = request.headers.get("authorization")?.replace("Bearer ", "");
    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    if (!body || typeof body !== "object") {
      return NextResponse.json({ message: "Missing plan selection." }, { status: 400 });
    }
    const card = body.setupIntentId;
    if ((card != null || body.useCardForRenewals != null) &&
        (typeof card !== "string" || !/^seti_[A-Za-z0-9]+$/.test(card) ||
         body.useCardForRenewals !== true || !body.confirmation)) {
      return NextResponse.json({ message: "Confirm card use for this subscription." }, { status: 400 });
    }
    const requestedPlanId = Number(body.planId);
    if (!Number.isSafeInteger(requestedPlanId) || requestedPlanId < 1 ||
        (body.billingCycle !== undefined && !["monthly", "yearly"].includes(body.billingCycle)) ||
        (body.confirmation != null && typeof body.confirmation !== "string")) {
      return NextResponse.json({message: "Invalid plan selection"}, {status: 400});
    }
    const billingCycle: "monthly" | "yearly" =
      body.billingCycle === "yearly" ? "yearly" : "monthly";

    if (!requestedPlanId) {
      return NextResponse.json(
        { message: "planId is required" },
        { status: 400 }
      );
    }

    /* ---------- 1. Load the requested plan ---------- */
    const planRes = await fetch(
      `${AUTH_BACKEND}/api/v1/auth/subscription-plans/${requestedPlanId}`,
      { headers: { Authorization: `Bearer ${token}`, ...NGrok_HEADERS } }
    );

    if (!planRes.ok) {
      const rawBody = await planRes.text();
      console.error("[subscription-change] plan lookup failed");
      if (planRes.status === 401 || planRes.status === 403) {
        return NextResponse.json(
          { message: "Not allowed to view this plan.", detail: rawBody },
          { status: planRes.status }
        );
      }
      if (planRes.status >= 500) {
        return NextResponse.json(
          { message: "Plan service error", detail: rawBody },
          { status: 502 }
        );
      }
      return NextResponse.json(
        { message: `Plan ${requestedPlanId} not found.` },
        { status: 404 }
      );
    }

    const requestedPlan = unwrap<{id:number, name:string, code:string, monthlyPrice:number, yearlyPrice:number}>(await planRes.json());
    if (Number(requestedPlan?.id) !== requestedPlanId) {
      return NextResponse.json({message: "Plan lookup mismatch"}, {status: 502});
    }
    const isRequestingFree = requestedPlan.monthlyPrice != null && requestedPlan.yearlyPrice != null &&
      Number(requestedPlan.monthlyPrice) === 0 && Number(requestedPlan.yearlyPrice) === 0;
    if (isRequestingFree && body.confirmation != null) {
      return NextResponse.json({message: "Plan changed. Refresh and try again."}, {status: 409});
    }

    /* ---------- 2. Load the salon ---------- */
    const salon = await loadSalonForUser(token);
    if (!salon) {
      return NextResponse.json({ message: "Salon not found" }, { status: 404 });
    }
    const salonId: number = salon.id;

    if (!salonId) {
      return NextResponse.json(
        { message: "Salon ID could not be resolved" },
        { status: 500 }
      );
    }

    if (!isRequestingFree) {
      const change = await fetch(
        `${PAYMENT_BACKEND}/api/v1/auth/stripe/subscriptions/salons/change`,
        {
          method: "POST", cache: "no-store",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...NGrok_HEADERS },
          body: JSON.stringify({planId: requestedPlanId, billingCycle, confirmation: body.confirmation ?? null,
            ...(card ? {setupIntentId: card, useCardForRenewals: true} : {})}),
        }
      );
      // Only an explicit 204 permits a new checkout.
      if (change.status !== 204) {
        const data = await change.json().catch(() => null);
        if (!change.ok || !data?.state) {
          const message = change.status === 409 && typeof data?.message === "string"
            ? data.message : "Unable to verify the plan change. Refresh before retrying.";
          return NextResponse.json({success: false, message}, {status: change.ok ? 502 : change.status});
        }
        if (data.state === "QUOTE" && data.kind !== "RENEWAL") {
          return NextResponse.json({ message: "Card entry is unavailable. No upgrade was submitted." }, {status: 409});
        }
        return NextResponse.json({...data, planId: requestedPlanId, billingCycle},
          {headers: {"Cache-Control": "no-store"}});
      }
      if (body.confirmation != null) {
        return NextResponse.json({message:"Subscription changed. Refresh first."}, {status:409});
      }
    }

    /* ---------- 3. Free-plan eligibility (only when requesting free) ---------- */
    if (isRequestingFree) {
      if (salon.selectedPlanId) {
        const currentPlanRes = await fetch(
          `${AUTH_BACKEND}/api/v1/auth/subscription-plans/${salon.selectedPlanId}`,
          { headers: { Authorization: `Bearer ${token}`, ...NGrok_HEADERS } }
        );
        if (currentPlanRes.ok) {
          const currentPlan = await currentPlanRes.json();
          if (Number(currentPlan.monthlyPrice) > 0) {
            return NextResponse.json(
              { message: "You can't downgrade from a paid plan to a free plan." },
              { status: 400 }
            );
          }
        }
      }

      const subStart =
        salon.subscriptionStartDate ?? salon.SubscriptionStartDate;
      if (subStart) {
        return NextResponse.json(
          { message: "You've already used your free trial." },
          { status: 400 }
        );
      }
    }

    /* ---------- 4a. FREE plan → apply immediately ---------- */
    if (isRequestingFree) {
      const res = await fetch(
        `${BUSINESS_BACKEND}/api/v1/auth/business/salons/${salonId}/subscription`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
            ...NGrok_HEADERS,
          },
          body: JSON.stringify({
            planId: requestedPlanId,


          }),
        }
      );

      const rawText = await res.text();
      if (!res.ok) {
        console.error("[subscription-change] free apply failed");
        return NextResponse.json(
          { message: "Could not activate free plan", detail: rawText },
          { status: 502 }
        );
      }

      return NextResponse.json({
        requiresPayment: false,
        success: true,
        message: `Subscription changed to ${requestedPlan.name ?? "free plan"}`,
        planId: requestedPlan.id,
        planCode: requestedPlan.code,
      });
    }

    /* ---------- 4b. PAID plan → Stripe embedded checkout ---------- */
    const checkoutRes = await fetch(
      `${PAYMENT_BACKEND}/api/v1/auth/stripe/create-embedded-session`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
          ...NGrok_HEADERS,
        },
        body: JSON.stringify({
          userType: "SALON",
          salonId,
          planId: requestedPlanId,
          billingCycle,
          paymentType: "SUBSCRIPTION",
        }),
      }
    );

    const checkoutRaw = await checkoutRes.text();
    let checkout: CheckoutResponse;
    try {
      checkout = checkoutRaw ? JSON.parse(checkoutRaw) : {};
    } catch {
      checkout = { message: checkoutRaw };
    }

    if (!checkoutRes.ok) {
  const status = checkoutRes.status;

  console.error("[subscription-change] checkout failed", {
    status,
  });

  const messages: Record<number, string> = {
    400: "Invalid subscription request.",
    401: "Your session has expired. Please sign in again.",
    403: "You are not authorized to change this subscription.",
    404: "The requested subscription plan was not found.",
    409: "A subscription conflict exists. Please check your current subscription before trying again.",
    429: "Too many requests. Please try again later.",
    503: "The subscription service is temporarily unavailable.",
  };

  return NextResponse.json(
    {
      success: false,
      message:
        messages[status] ??
        "Unable to change subscription at this time.",
    },
    { status }
  );
}

    const clientSecret: string | null =
      checkout.clientSecret ?? checkout.client_secret ?? null;
    const checkoutUrl: string | null =
      checkout.url ?? checkout.checkoutUrl ?? null;
    const sessionId: string | null = checkout.sessionId ?? checkout.id ?? null;


    if (!clientSecret && !checkoutUrl) {
      console.error("[subscription-change] Stripe session created but no clientSecret or checkoutUrl returned");
      return NextResponse.json(
        {
          message: "Checkout could not be started — no session returned",
          detail: checkout,
        },
        { status: 502 }
      );
    }

    return NextResponse.json({
      requiresPayment: true,
      clientSecret,
      checkoutUrl,
      sessionId,
      amount: checkout.amount ?? null,
      planId: requestedPlanId,
      planCode: requestedPlan.code,
      billingCycle,
    });
  } catch {
    console.error("[subscription-change] error:");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

async function scheduledChange(request: NextRequest, cancel: boolean) {
  const auth = request.headers.get("authorization");
  if (!auth || !/^Bearer [^\s]+$/i.test(auth)) {
    return NextResponse.json({message:"Please sign in again."}, {status:401});
  }
  const id = request.nextUrl.searchParams.get("changeId");
  if (cancel && (!id || !/^[a-f0-9]{8}-(?:[a-f0-9]{4}-){3}[a-f0-9]{12}$/i.test(id))) {
    return NextResponse.json({message:"Invalid scheduled change."}, {status:400});
  }
  const suffix = cancel ? id + "/cancel" : "scheduled";
  try {
    const response = await fetch(
      `${PAYMENT_BACKEND}/api/v1/auth/stripe/subscriptions/salons/change/${suffix}`, {
        method: cancel ? "POST" : "GET", cache:"no-store", redirect:"error",
        headers:{Authorization: auth, ...NGrok_HEADERS}
      });
    const headers = {"Cache-Control":"private, no-store"};
    if (!cancel && response.status === 204) return new Response(null,{status:204,headers});
    const data = await response.json().catch(() => null);
    if (!response.ok || data?.state !== (cancel ? "CANCELLED" : "SCHEDULED") ||
        (cancel && data.changeId !== id)) {
      return NextResponse.json({message:"Refresh to check your scheduled plan change."},
        {status:response.ok ? 502 : response.status,headers});
    }
    return NextResponse.json(data,{headers});
  } catch {
    return NextResponse.json({message:"Could not verify your scheduled change."},{status:502});
  }
}

export function GET(request: NextRequest) { return scheduledChange(request, false); }
export function DELETE(request: NextRequest) { return scheduledChange(request, true); }
