
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import {
  getPaymentsByMemberId,
} from "@/src/features/payment/services/payment.service";

interface RouteContext {
  params: Promise<{
    memberId: string;
  }>;
}

export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const { memberId } = await context.params;

    const searchParams = request.nextUrl.searchParams;

    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 100
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 }
      );
    }

    const result = await getPaymentsByMemberId(
      memberId,
      page,
      limit
    );

    return NextResponse.json({
      success: true,
      memberId,
      ...result,
    });
  } catch (error: unknown) {
    console.error("GET Member Payments Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch member payment history.";

    const status =
      message === "Invalid member ID." ? 400 : 500;

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }
}
