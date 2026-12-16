
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  getCenterById,
  updateCenter,
  updateCenterStatus,
  deleteCenter,
  CenterServiceError,
} from "@/src/features/center/services/center.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET: View center details
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const center = await getCenterById(id);

    return NextResponse.json(
      { success: true, center },
      { status: 200 }
    );
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("GET Center API Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to fetch center details." },
      { status: 500 }
    );
  }
}

// PUT: Update center
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const result = await updateCenter(id, body);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("PUT Center API Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update center." },
      { status: 500 }
    );
  }
}

// PATCH: Update center active status
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        { success: false, message: "A valid isActive value is required." },
        { status: 400 }
      );
    }

    const result = await updateCenterStatus(id, body.isActive);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("PATCH Center API Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to update center status." },
      { status: 500 }
    );
  }
}

// DELETE: Delete center
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: "Unauthorized. Admin access required." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const result = await deleteCenter(id);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    if (error instanceof CenterServiceError) {
      return NextResponse.json(
        { success: false, message: error.message },
        { status: error.statusCode }
      );
    }

    console.error("DELETE Center API Error:", error);

    return NextResponse.json(
      { success: false, message: "Failed to delete center." },
      { status: 500 }
    );
  }
}
