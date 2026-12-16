
import { registerStaff, AuthServiceError } from "@/src/features/auth/services/auth.service";
import { NextRequest, NextResponse } from "next/server";



export async function POST(request: NextRequest) {
  try {
    // Read registration data
    let body: unknown;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid JSON request.",
        },
        { status: 400 }
      );
    }

    // Service validates data and creates Staff account
    const result = await registerStaff(body);

    return NextResponse.json(result, {
      status: 201,
      headers: {
        "Cache-Control": "no-store",
      },
    });
  } catch (error: unknown) {
    if (error instanceof AuthServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        {
          status: error.statusCode,
          headers: {
            "Cache-Control": "no-store",
          },
        }
      );
    }

    console.error("Registration API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Something went wrong. Please try again.",
      },
      { status: 500 }
    );
  }
}
