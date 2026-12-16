
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import { approveLoan } from "@/src/features/loan/services/loan-approval.service";
import { rejectLoan } from "@/src/features/loan/services/loan-rejection.service";

import { rejectLoanSchema } from "@/src/features/loan/validations/loan.validation";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// POST: Approve Loan
export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const result = await approveLoan(id, adminId);

    return NextResponse.json({
      success: true,
      message: "Loan approved successfully.",
      loan: result,
    });
  } catch (error) {
    console.error("LOAN APPROVAL API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to approve loan.",
      },
      { status: 400 }
    );
  }
}

// PATCH: Reject Loan
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await params;

    const body: unknown = await request.json();

    const validation = rejectLoanSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid rejection details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await rejectLoan(
      id,
      adminId,
      validation.data.rejectionReason
    );

    return NextResponse.json({
      success: true,
      message: "Loan rejected successfully.",
      loan: result,
    });
  } catch (error) {
    console.error("LOAN REJECTION API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to reject loan.",
      },
      { status: 400 }
    );
  }
}
