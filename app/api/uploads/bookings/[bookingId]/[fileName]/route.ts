import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest, context: { params: Promise<{ bookingId: string; fileName: string }> }) {
  const authorization = request.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return new NextResponse(null, { status: 401 });

  const gateway = process.env.BACKEND_URL?.replace(/\/+$/, "");
  if (!gateway) return new NextResponse(null, { status: 503 });

  const { bookingId, fileName } = await context.params;
  if (!/^\d+$/.test(bookingId) || !/^[a-z0-9_-]+\.(?:jpg|jpeg|png|gif|webp)$/i.test(fileName)) {
    return new NextResponse(null, { status: 404 });
  }

  try {
    const upstream = await fetch(`${gateway}/bookingservice/api/v1/auth/bookings/images/${bookingId}/${encodeURIComponent(fileName)}`, {
      headers: { Authorization: authorization },
      cache: "no-store",
      signal: AbortSignal.timeout(10000),
    });
    if (!upstream.ok) return new NextResponse(null, { status: upstream.status });
    return new NextResponse(upstream.body, {
      headers: {
        "Content-Type": upstream.headers.get("Content-Type") ?? "application/octet-stream",
        "Cache-Control": "private, no-store",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch {
    return new NextResponse(null, { status: 502 });
  }
}
