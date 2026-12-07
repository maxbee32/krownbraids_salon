import { NextResponse } from "next/server";

const BACKEND_URL =
  `${process.env.BACKEND_URL?.replace(/\/+$/, "") ?? ""}/aservice/api/v1/auth/subscription-plans/active`;

export async function GET() {
  try {
    ;
    ;

    const response = await fetch(BACKEND_URL, {
      method: "GET",
      headers: {
        Accept: "application/json",
      },
      cache: "no-store",
    });

    ;

    const rawResponse = await response.text();

    ;

    let data: { message?: string; error?: string };

    try {
      data = JSON.parse(rawResponse);
    } catch {
      data = {
        message: rawResponse,
      };
    }

    if (!response.ok) {
      return NextResponse.json(
        {
          message:
            data?.message ||
            data?.error ||
            "Failed to fetch subscription plans",
        },
        {
          status: response.status,
        }
      );
    }

    return NextResponse.json(data, {
      status: 200,
    });

  } catch (error) {
    console.error("Subscription plans proxy error:");

    return NextResponse.json(
      {
        message:
          error instanceof Error
            ? error.message
            : "Internal server error",
      },
      {
        status: 500,
      }
    );
  }
}