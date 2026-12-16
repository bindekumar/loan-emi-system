
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  createCenter,
  getAllCenters,
  CenterServiceError,
} from "@/src/features/center/services/center.service";

// GET: Fetch all centers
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

    const searchParams = request.nextUrl.searchParams;

    const page = Number(searchParams.get("page") || 1);
    const limit = Number(searchParams.get("limit") || 10);
    const villageId = searchParams.get("villageId") || undefined;

    const result = await getAllCenters(page, limit, villageId);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("GET Centers API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to fetch centers.",
      },
      { status: 500 }
    );
  }
}

// POST: Create a new center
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

    const result = await createCenter(body);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    console.error("POST Centers API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Failed to create center.",
      },
      { status: 500 }
    );
  }
}
