
import { NextRequest, NextResponse } from "next/server";
import { Types } from "mongoose";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import {
  getEMIs,
  getEMIsByLoanId,
  getEMIsByMemberId,
} from "@/src/features/emi/services/emi.service";

import {
  getOverdueEMISummary,
} from "@/src/features/emi/services/emi-status.service";

import {
  emiListQuerySchema,
} from "@/src/features/emi/validations/emi.validation";

// GET: EMI List, Loan Schedule, Member History, Overdue Summary
export async function GET(request: NextRequest) {
  try {
    // Admin Authentication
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

    // Database Connection
    await connectToDatabase();

    const { searchParams } = new URL(request.url);

    const loanId = searchParams.get("loanId");
    const memberId = searchParams.get("memberId");
    const summary = searchParams.get("summary");

    // Overdue Summary
    if (summary === "overdue") {
      const result = await getOverdueEMISummary();

      return NextResponse.json({
        success: true,
        ...result,
      });
    }

    // Prevent ambiguous filters
    if (loanId && memberId) {
      return NextResponse.json(
        {
          success: false,
          message: "Use either loanId or memberId, not both.",
        },
        { status: 400 }
      );
    }

    // Loan EMI Schedule
    if (loanId) {
      if (!Types.ObjectId.isValid(loanId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid loan ID.",
          },
          { status: 400 }
        );
      }

      const emis = await getEMIsByLoanId(loanId);

      return NextResponse.json({
        success: true,
        emis,
      });
    }

    // Member EMI History
    if (memberId) {
      if (!Types.ObjectId.isValid(memberId)) {
        return NextResponse.json(
          {
            success: false,
            message: "Invalid member ID.",
          },
          { status: 400 }
        );
      }

      const emis = await getEMIsByMemberId(memberId);

      return NextResponse.json({
        success: true,
        emis,
      });
    }

    // Validate List Query Parameters
    const validation = emiListQuerySchema.safeParse({
      page: searchParams.get("page") || 1,
      limit: searchParams.get("limit") || 10,
      status: searchParams.get("status") || undefined,
      search: searchParams.get("search") || undefined,
    });

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid EMI filter parameters.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    // Paginated EMI List
    const result = await getEMIs(validation.data);

    return NextResponse.json({
      success: true,
      emis: result.emis,
      pagination: result.pagination,
    });
  } catch (error) {
    console.error("GET EMI API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to fetch EMI records.",
      },
      { status: 500 }
    );
  }
}
