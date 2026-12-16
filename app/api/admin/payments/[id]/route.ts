
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import {
  getPaymentById,
} from "@/src/features/payment/services/payment.service";

interface RouteContext {
  params: Promise<{
    id: string;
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

    const { id } = await context.params;

    const payment = await getPaymentById(id);

    return NextResponse.json({
      success: true,
      payment,
    });
  } catch (error: unknown) {
    console.error("GET Payment Details Error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Failed to fetch payment details.";

    const status =
      message === "Payment not found." ||
      message === "Invalid payment ID."
        ? 404
        : 500;

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status }
    );
  }
}
