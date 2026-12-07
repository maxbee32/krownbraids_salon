import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const gateway = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!gateway) {
    return NextResponse.json({ error: "Revenue service unavailable" }, { status: 503 });
  }
  const query = new URLSearchParams({ range: request.nextUrl.searchParams.get("range") ?? "30d" });
  try {
    const upstream = await fetch(`${gateway}/pservice/api/v1/auth/payments/salon/revenue?${query}`, {
      headers: { Authorization: authorization },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    const body = await upstream.json().catch(() => ({ error: "Could not load salon revenue" }));
    return NextResponse.json(body, { status: upstream.status, headers: { "Cache-Control": "no-store" } });
  } catch {
    return NextResponse.json({ error: "Could not load salon revenue" }, { status: 502 });
  }
}
