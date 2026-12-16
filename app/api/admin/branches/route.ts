
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  createBranch,
  getAllBranches,
  BranchServiceError,
} from "@/src/features/branch/services/branch.service";

// GET: Branch list with pagination
export async function GET(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const pageParam = searchParams.get("page") || "1";
    const limitParam = searchParams.get("limit") || "10";

    const page = Number(pageParam);
    const limit = Number(limitParam);

    if (
      !Number.isInteger(page) ||
      !Number.isInteger(limit) ||
      page < 1 ||
      limit < 1 ||
      limit > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 }
      );
    }

    const result = await getAllBranches(page, limit);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("Get Branches API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch branches.",
      },
      { status: 500 }
    );
  }
}

// POST: Create branch
export async function POST(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();
    const result = await createBranch(body);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof BranchServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("Create Branch API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create branch.",
      },
      { status: 500 }
    );
  }
}
