// app/api/auth/services/route.ts
import { NextRequest, NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/servicesservice/api/v1/auth/services`;

// =====================================================
// GET ALL SERVICES FOR A SALON
// GET /api/auth/services?salonId={salonId}
// =====================================================

export async function GET(request: NextRequest) {
  try {
    ;
    ;

    let authHeader = request.headers.get("authorization");
    ;

    if (!authHeader) {
      authHeader = request.headers.get("Authorization");
      ;
    }

    ;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      ;
      return NextResponse.json(
        { message: "Authorization token is required" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);
    ;

    const { searchParams } = new URL(request.url);
    const salonId = searchParams.get("salonId");

    ;

    if (!salonId) {
      ;
      return NextResponse.json(
        { message: "Salon ID is required" },
        { status: 400 }
      );
    }

    const backendUrl = `${BACKEND_URL}/salon/${salonId}`;
    ;

    const backendResponse = await fetch(backendUrl, {
      method: "GET",
      headers: {
        "Authorization": `Bearer ${token}`,
        "Content-Type": "application/json",
        "Accept": "application/json",
      },
    });

    ;

    const rawResponse = await backendResponse.text();
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = rawResponse || "Failed to fetch services";
    }

    if (!backendResponse.ok) {
      ;

      if (backendResponse.status === 401 || backendResponse.status === 403) {
        return NextResponse.json(
          { message: "Session expired. Please login again." },
          { status: 401 }
        );
      }

      return NextResponse.json(
        { message: data.message || "Failed to fetch services" },
        { status: backendResponse.status }
      );
    }

    ;
    return NextResponse.json(data, { status: backendResponse.status });

  } catch (error) {
    console.error("Get services API error:");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}

// =====================================================
// CREATE A SERVICE (no images)
// POST /api/auth/services?salonId={salonId}
// =====================================================

export async function POST(request: NextRequest) {
  try {
    ;
    ;

    const authHeader = request.headers.get("authorization");
    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return NextResponse.json(
        { message: "Unauthorized: No token provided" },
        { status: 401 }
      );
    }

    const token = authHeader.substring(7);

    const { searchParams } = new URL(request.url);
    const salonId = searchParams.get("salonId");

    if (!salonId) {
      return NextResponse.json(
        { message: "Salon ID is required" },
        { status: 400 }
      );
    }

    const body = await request.text();
    ;

    const backendUrl = `${BACKEND_URL}/salon/${salonId}`;
    ;

    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        Accept: "application/json",
      },
      body,
    });

    const rawResponse = await backendResponse.text();
    ;
    ;

    let data;
    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = rawResponse || "Failed to create service";
    }

    if (!backendResponse.ok) {
      return NextResponse.json(
        { message: (data && data.message) || "Failed to create service" },
        { status: backendResponse.status }
      );
    }

    return NextResponse.json(data, { status: backendResponse.status });
  } catch (error) {
    console.error("Create service API error:");
    return NextResponse.json(
      { message: "Internal server error" },
      { status: 500 }
    );
  }
}