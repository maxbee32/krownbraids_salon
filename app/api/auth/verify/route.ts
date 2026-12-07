// app/api/auth/verify/route.ts
import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/sservice/api/v1/auth/salon-owner`;

// =====================================================
// VERIFY SALON OWNER EMAIL
// POST /api/auth/verify
// =====================================================

export async function POST(request: Request) {
  try {
    ;

    // GET JWT FROM FRONTEND
    const authorization = request.headers.get("authorization");

    ;
    ;

    if (!authorization) {
      return NextResponse.json(
        {
          message: "Verification token is required",
        },
        {
          status: 401,
        }
      );
    }

    // GET REQUEST BODY
    const body = await request.json();
    const otp = body.otp?.toString().trim();

    ;

    // VALIDATE OTP
    if (!otp) {
      return NextResponse.json(
        {
          message: "OTP is required",
        },
        {
          status: 400,
        }
      );
    }

    if (!/^\d{4}$/.test(otp)) {
      return NextResponse.json(
        {
          message: "OTP must be a 4-digit number",
        },
        {
          status: 400,
        }
      );
    }

    // BACKEND URL
    const backendUrl = `${BACKEND_URL}/verify-otp`;

    ;

    // Prepare the request body
    const requestBody = {
      otp: otp,
    };

    ;

    // CALL SPRING BOOT
    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authorization,
        "Accept": "application/json",
      },
      body: JSON.stringify(requestBody),
    });

    ;

    // READ RESPONSE
    const rawResponse = await backendResponse.text();
    ;

    let data: { message?: string; error?: string };

    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = {
        message: rawResponse || "Verification completed",
      };
    }

    // BACKEND ERROR
    if (!backendResponse.ok) {
      // Check if the error is related to authentication
      if (backendResponse.status === 401 || backendResponse.status === 403) {
        return NextResponse.json(
          {
            message: "Your verification session has expired. Please request a new code.",
            requiresNewToken: true,
          },
          {
            status: backendResponse.status,
          }
        );
      }
      
      return NextResponse.json(
        {
          message: data.message || data.error || "Email verification failed",
          ...data,
        },
        {
          status: backendResponse.status,
        }
      );
    }

    // SUCCESS
    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Verify OTP API error:");

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}

// =====================================================
// RESEND OTP
// PUT /api/auth/verify
// The email is NOT sent from the frontend.
// Spring Boot gets the email from the JWT.
// =====================================================

export async function PUT(request: Request) {
  try {
    ;

    // GET JWT FROM FRONTEND
    const authorization = request.headers.get("authorization");

    ;

    if (!authorization) {
      return NextResponse.json(
        {
          message: "Verification token is required",
        },
        {
          status: 401,
        }
      );
    }

    // BACKEND URL
    const backendUrl = `${BACKEND_URL}/resend-otp`;

    ;

    // CALL SPRING BOOT
    const backendResponse = await fetch(backendUrl, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Authorization": authorization,
        "Accept": "application/json",
      },
    });

    ;

    // READ RESPONSE
    const rawResponse = await backendResponse.text();
    ;

    let data: { message?: string; error?: string };

    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = {
        message: rawResponse || "Verification code sent successfully",
      };
    }

    // BACKEND ERROR
    if (!backendResponse.ok) {
      if (backendResponse.status === 401 || backendResponse.status === 403) {
        return NextResponse.json(
          {
            message: "Your verification session has expired. Please register again.",
            requiresNewToken: true,
          },
          {
            status: backendResponse.status,
          }
        );
      }
      
      return NextResponse.json(
        {
          message: data.message || data.error || "Failed to resend verification code",
          ...data,
        },
        {
          status: backendResponse.status,
        }
      );
    }

    // SUCCESS
    return NextResponse.json(data, {
      status: backendResponse.status,
    });
  } catch (error) {
    console.error("Resend OTP API error:");

    return NextResponse.json(
      {
        message: "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}