
import { NextRequest, NextResponse } from "next/server";

import mongoose from "mongoose";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Loan from "@/src/features/loan/models/Loan.model";

import { createLoanApplication } from "@/src/features/loan/services/loan.service";
import { createLoanSchema } from "@/src/features/loan/validations/loan.validation";

// GET: Loan Application List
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

    const { searchParams } = new URL(request.url);

    const page = Math.max(
      1,
      Number(searchParams.get("page") || 1)
    );

    const limit = Math.min(
      50,
      Math.max(1, Number(searchParams.get("limit") || 10))
    );

    const status = searchParams.get("status");

    const filter: Record<string, unknown> = {
      isActive: true,
    };

    if (
      status &&
      ["pending", "approved", "rejected", "disbursed", "closed"].includes(status)
    ) {
      filter.status = status;
    }

    const skip = (page - 1) * limit;

    const [loans, totalRecords] = await Promise.all([
      Loan.find(filter)
        .populate("member", "memberId fullName mobile")
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .select("-__v")
        .lean(),

      Loan.countDocuments(filter),
    ]);

    return NextResponse.json({
      success: true,
      loans,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalRecords / limit),
        totalRecords,
        limit,
      },
    });
  } catch (error) {
    console.error("GET LOANS API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch loan applications.",
      },
      { status: 500 }
    );
  }
}

// POST: Create Loan Application
export async function POST(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();

    const validation = createLoanSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid loan application details.",
          errors: validation.error.flatten().fieldErrors,
        },
        { status: 400 }
      );
    }

    const result = await createLoanApplication(
      validation.data,
      adminId
    );

    return NextResponse.json(
      {
        success: true,
        message: "Loan application created successfully.",
        loan: result,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("POST LOAN API ERROR:", error);

    if (error instanceof mongoose.Error.ValidationError) {
      return NextResponse.json(
        {
          success: false,
          message: "Loan application validation failed.",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to create loan application.",
      },
      { status: 400 }
    );
  }
}
