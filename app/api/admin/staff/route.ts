
import { NextRequest, NextResponse } from "next/server";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import User from "@/src/features/auth/models/User.model";
import { staffApprovalSchema } from "@/src/features/auth/validations/auth.validation";
import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

// GET: Pending Staff List
export async function GET(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    await connectToDatabase();

    const staff = await User.find({
      role: "staff",
      status: "pending",
    })
      .select("name email phone role status createdAt")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json(
      {
        success: true,
        message: "Pending staff fetched successfully.",
        count: staff.length,
        staff,
      },
      {
        status: 200,
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("Pending Staff API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch pending staff." },
      { status: 500 }
    );
  }
}

// PATCH: Approve or Reject Staff
export async function PATCH(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const body = await request.json();
    const validation = staffApprovalSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid staff approval data.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const { staffId, status } = validation.data;

    await connectToDatabase();

    const staff = await User.findOne({
      _id: staffId,
      role: "staff",
    });

    if (!staff) {
      return NextResponse.json(
        { success: false, message: "Staff account not found." },
        { status: 404 }
      );
    }

    if (staff.status !== "pending") {
      return NextResponse.json(
        {
          success: false,
          message: `Staff account is already ${staff.status}.`,
        },
        { status: 409 }
      );
    }

    staff.status = status;

    if (status === "approved") {
      staff.approvedBy = staff._id.constructor === undefined
        ? undefined
        : adminId as never;
      staff.approvedAt = new Date();
    }

    await staff.save();

    return NextResponse.json(
      {
        success: true,
        message:
          status === "approved"
            ? "Staff approved successfully."
            : "Staff rejected successfully.",
        staff: {
          id: staff._id.toString(),
          name: staff.name,
          email: staff.email,
          status: staff.status,
          approvedAt: staff.approvedAt ?? null,
        },
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("Staff Approval API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update staff status." },
      { status: 500 }
    );
  }
}
