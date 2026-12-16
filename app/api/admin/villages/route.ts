
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  createVillage,
  getAllVillages,
  VillageServiceError,
} from "@/src/features/village/services/village.service";

// GET: Fetch all villages with pagination and optional branch filter
export async function GET(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      );
    }

    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);
    const branchId = searchParams.get("branchId") ?? undefined;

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

    const result = await getAllVillages(page, limit, branchId);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof VillageServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("Get Villages API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch villages.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a new village
export async function POST(request: NextRequest) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized. Admin access required.",
        },
        { status: 401 }
      );
    }

    const body = await request.json();

    const result = await createVillage(body);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof VillageServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("Create Village API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to create village.",
      },
      { status: 500 }
    );
  }
}
