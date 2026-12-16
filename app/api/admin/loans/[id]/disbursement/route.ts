
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { disburseLoan } from "@/src/features/loan/services/loan-disbursement.service";
import { disburseLoanSchema } from "@/src/features/loan/validations/loan.validation";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function POST(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // Admin authentication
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

    // Get Loan ID
    const { id } = await params;

    // Validate request body
    const body: unknown = await request.json();

    const validation = disburseLoanSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid disbursement details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Disburse Loan
    const loan = await disburseLoan(
      id,
      adminId,
      validation.data.disbursementReference
    );

    return NextResponse.json(
      {
        success: true,
        message: "Loan disbursed successfully.",
        data: loan,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Loan disbursement API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to disburse loan.",
      },
      { status: 400 }
    );
  }
}
