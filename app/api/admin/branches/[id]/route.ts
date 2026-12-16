
import { NextRequest, NextResponse } from "next/server";
import mongoose from "mongoose";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  BranchServiceError,
  getBranchById,
  updateBranch,
  updateBranchStatus,
  deleteBranch,
} from "@/src/features/branch/services/branch.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET: View single branch
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid branch ID." },
        { status: 400 }
      );
    }

    const result = await getBranchById(id);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BranchServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("View Branch API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to fetch branch." },
      { status: 500 }
    );
  }
}

// PUT: Update branch
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid branch ID." },
        { status: 400 }
      );
    }

    const body = await request.json();
    const result = await updateBranch(id, body);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BranchServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Update Branch API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update branch." },
      { status: 500 }
    );
  }
}

// PATCH: Activate / Deactivate branch
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid branch ID." },
        { status: 400 }
      );
    }

    const body: unknown = await request.json();

    if (
      typeof body !== "object" ||
      body === null ||
      !("isActive" in body) ||
      typeof body.isActive !== "boolean"
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "isActive must be true or false.",
        },
        { status: 400 }
      );
    }

    const result = await updateBranchStatus(id, body.isActive);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BranchServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Branch Status API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to update branch status." },
      { status: 500 }
    );
  }
}

// DELETE: Delete branch
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized." },
        { status: 401 }
      );
    }

    const { id } = await params;

    if (!mongoose.isValidObjectId(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid branch ID." },
        { status: 400 }
      );
    }

    const result = await deleteBranch(id);

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof BranchServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("Delete Branch API Error:", error);

    return NextResponse.json(
      { success: false, message: "Unable to delete branch." },
      { status: 500 }
    );
  }
}
