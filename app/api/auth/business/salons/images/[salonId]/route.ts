// app/api/auth/business/salons/images/[salonId]/route.ts
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/bservice`;

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ salonId: string }> }
) {
  try {
    const { salonId } = await context.params;
    const token = request.headers.get("authorization")?.replace("Bearer ", "");

    if (!token) {
      return NextResponse.json({ message: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const kind = formData.get("kind");
    if (!/^[1-9]\d*$/.test(salonId) || (kind !== null && kind !== "logo" && kind !== "cover" && kind !== "profile")) {
      return NextResponse.json({message:"Invalid salon or image type."},{status:400});
    }
    const file = formData.get("file") as File | null;

    if (!file || typeof file === "string" || !file.size) {
      return NextResponse.json({ message: "No file provided" }, { status: 400 });
    }

    const backendFormData = new FormData();
    backendFormData.append("file", file);

    const suffix = kind ? "?kind=" + kind : "";
    const url = `${BACKEND_URL}/api/v1/auth/business/salons/images/${salonId}${suffix}`;
    ;

    const backendResponse = await fetch(url, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "ngrok-skip-browser-warning": "true",
      },
      body: backendFormData,
    });

    const rawText = await backendResponse.text();
    ;

    if (!backendResponse.ok) {
      return NextResponse.json(
        { message: rawText || "Upload failed" },
        { status: backendResponse.status }
      );
    }

    if (kind) {
      const result = rawText.trim().startsWith("{") ? JSON.parse(rawText) : null;
      if (result?.saved !== true || result?.kind !== kind ||
          typeof result.url !== "string" || !result.url.startsWith("https://")) {
        return NextResponse.json({ message: "Image save was not confirmed. Refresh your salon." },{status:502});
      }
      return NextResponse.json({url:result.url, saved:true, kind},
        {status:201, headers:{"Cache-Control":"private, no-store"}});
    }
    return NextResponse.json({ url: rawText.trim() });
  } catch {
    console.error("[salon-upload] error:");
    return NextResponse.json({ message: "Upload failed" }, { status: 500 });
  }
}