import { NextResponse } from "next/server";

async function forward(request: Request, method: "GET" | "POST") {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ message: "Authentication required" }, { status: 401 });
  }

  const gateway = process.env.BACKEND_URL?.replace(/\/+$/, "");
  const origin = process.env.PAYMENT_SERVICE_URL || (gateway ? `${gateway}/pservice` : "");
  if (!origin) {
    return NextResponse.json({ message: "Billing service unavailable" }, { status: 503 });
  }

  const action = method === "POST" ? "/cancel" : "";
  try {
    const response = await fetch(`${origin}/api/v1/auth/stripe/subscriptions/salons${action}`, {
      method,
      headers: { Authorization: authorization },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!response.ok) {
      const message = response.status === 409
        ? "No verified paid period is available. Contact billing support."
        : "Unable to complete the subscription request.";
      return NextResponse.json({ message }, { status: response.status });
    }
    return NextResponse.json(await response.json(), { headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ message: "Billing service unavailable" }, { status: 502 });
  }
}

export function GET(request: Request) {
  return forward(request, "GET");
}

export function POST(request: Request) {
  return forward(request, "POST");
}
