// app/api/auth/stripe/verify/[sessionId]/route.ts
import { NextRequest, NextResponse } from "next/server";

const PAYMENT_BACKEND = `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/pservice`;

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ sessionId: string }> }
) {
  const authorization = req.headers.get("authorization");
  if (!authorization?.startsWith("Bearer ")) return new NextResponse(null, { status: 401 });
  const { sessionId } = await params;
  const res = await fetch(
    `${PAYMENT_BACKEND}/api/v1/auth/stripe/verify/${encodeURIComponent(sessionId)}`,
    { headers: { Authorization: authorization } }
  );
  const data = await res.json().catch(() => ({}));
  return NextResponse.json(data, { status: res.status });
}