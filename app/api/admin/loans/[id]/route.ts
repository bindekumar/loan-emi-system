
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Loan from "@/src/features/loan/models/Loan.model";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET: Fetch Single Loan Details
export async function GET(
  request: NextRequest,
  { params }: RouteContext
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

    const { id } = await params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid Loan ID.",
        },
        { status: 400 }
      );
    }

    await connectToDatabase();

    const loan = await Loan.findOne({
      _id: id,
      isActive: true,
    })
      .populate({
        path: "member",
        select: "memberId fullName fatherName mobile alternateMobile address center group kycStatus",
        populate: [
          {
            path: "center",
            select: "centerName centerId",
          },
          {
            path: "group",
            select: "groupName groupId groupNumber",
          },
        ],
      })
      .populate("appliedBy", "name email")
      .populate("approvedBy", "name email")
      .populate("disbursedBy", "name email")
      .select("-__v")
      .lean();

    if (!loan) {
      return NextResponse.json(
        {
          success: false,
          message: "Loan application not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      loan,
    });
  } catch (error) {
    console.error("GET LOAN DETAILS API ERROR:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch loan details.",
      },
      { status: 500 }
    );
  }
}
