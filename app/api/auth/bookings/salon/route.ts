import { NextRequest, NextResponse } from 'next/server';

const BACKEND_URL =
  process.env.BOOKING_SERVICE_URL ||
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/bookingservice`;

export async function GET(req: NextRequest) {
  try {
    const auth = req.headers.get('authorization') ?? '';
    if (!auth.startsWith('Bearer ')) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }

    const upstream = await fetch(
      `${BACKEND_URL}/api/v1/auth/bookings/salon/me${req.nextUrl.searchParams.get("alerts") === "1" ? "?alerts=1" : ""}`,
      {
        headers: {
          'ngrok-skip-browser-warning': 'true',
          Authorization: auth,
          Accept: 'application/json',
        },
        cache: 'no-store',
      }
    );

    const text = await upstream.text();
    const ct = upstream.headers.get('content-type') ?? '';

    if (text.length === 0) {
      return NextResponse.json({ error: 'Empty response' }, { status: upstream.status });
    }
    if (!ct.includes('application/json')) {
      return NextResponse.json(
        { error: 'Backend sent non-JSON', raw: text.slice(0, 300) },
        { status: 502 }
      );
    }

    let data: unknown;
    try {
      data = JSON.parse(text);
    } catch {
      return NextResponse.json({ error: 'Invalid JSON' }, { status: 502 });
    }

    return NextResponse.json(data, { status: upstream.status });
  } catch (err) {
    console.error("[salon bookings] proxy failed:");
    return NextResponse.json(
      { error: err instanceof Error ? err.message : 'Proxy failed' },
      { status: 502 }
    );
  }
}