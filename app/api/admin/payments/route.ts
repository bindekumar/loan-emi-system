
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import {
  getPayments,
} from "@/src/features/payment/services/payment.service";

import {
  collectPayment,
} from "@/src/features/payment/services/payment-collection.service";

import {
  collectPaymentSchema,
} from "@/src/features/payment/validations/payment.validation";

export async function GET(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const searchParams = request.nextUrl.searchParams;

    const result = await getPayments({
      page: Number(searchParams.get("page") || 1),
      limit: Number(searchParams.get("limit") || 10),
      search: searchParams.get("search") || undefined,
      paymentMethod: searchParams.get("paymentMethod") as
        | "cash"
        | "upi"
        | "bank_transfer"
        | "cheque"
        | undefined,
      paymentStatus: searchParams.get("paymentStatus") as
        | "completed"
        | "reversed"
        | undefined,
      memberId: searchParams.get("memberId") || undefined,
      loanId: searchParams.get("loanId") || undefined,
      emiId: searchParams.get("emiId") || undefined,
      fromDate: searchParams.get("fromDate") || undefined,
      toDate: searchParams.get("toDate") || undefined,
    });

    return NextResponse.json({
      success: true,
      ...result,
    });
  } catch (error: unknown) {
    console.error("GET Payments Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Failed to fetch payments.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const body: unknown = await request.json();

    const validation = collectPaymentSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Validation failed.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const payment = await collectPayment({
      ...validation.data,
      collectedBy: adminId,
    });

    return NextResponse.json(
      {
        success: true,
        message: "Payment collected successfully.",
        data: payment,
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    console.error("POST Payment Error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Payment collection failed.",
      },
      { status: 500 }
    );
  }
}
