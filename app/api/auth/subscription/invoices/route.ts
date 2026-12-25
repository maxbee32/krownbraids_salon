import { NextRequest, NextResponse } from "next/server";

const headers = { "Cache-Control": "private, no-store", Vary: "Authorization" };
const failure = (status: number) =>
  NextResponse.json({ message: "Could not load salon invoices." }, { status, headers });

export async function GET(request: NextRequest) {
  const authorization = request.headers.get("authorization");
  if (!authorization || !/^Bearer [^\s]+$/i.test(authorization)) return failure(401);
  const base = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!base) return failure(503);
  const cursor = request.nextUrl.searchParams.get("cursor");
  if (cursor !== null && !/^sub_[A-Za-z0-9]{1,100}:(in_[A-Za-z0-9]{1,100})?$/.test(cursor))
    return failure(400);
  const query = cursor ? "?cursor=" + encodeURIComponent(cursor) : "";
  try {
    const res = await fetch(base + "/pservice/api/v1/auth/stripe/subscriptions/salons/invoices" + query, {
      headers: { Authorization: authorization, "ngrok-skip-browser-warning": "true" },
      cache: "no-store", redirect: "error", signal: AbortSignal.timeout(18000),
    });
    if (!res.ok) return failure(res.status >= 400 ? res.status : 502);
    const body = await res.json();
    if (!Array.isArray(body?.data)) return failure(502);
    return NextResponse.json({ data: body.data, nextCursor: body.nextCursor ?? null }, { headers });
  } catch {
    return failure(502);
  }
}
