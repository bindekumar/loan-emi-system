
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  getVillageById,
  updateVillage,
  updateVillageStatus,
  deleteVillage,
  VillageServiceError,
} from "@/src/features/village/services/village.service";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// GET: Get village details
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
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

    const { id } = await params;

    const village = await getVillageById(id);

    return NextResponse.json(
      {
        success: true,
        village,
      },
      { status: 200 }
    );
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

    console.error("Get Village API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch village details.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update village details
export async function PUT(
  request: NextRequest,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const body = await request.json();

    const village = await updateVillage(id, body);

    return NextResponse.json(
      {
        success: true,
        message: "Village updated successfully.",
        village,
      },
      { status: 200 }
    );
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

    console.error("Update Village API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update village.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Update village active/inactive status
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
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

    const { id } = await params;
    const body = await request.json();

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "A valid isActive boolean value is required.",
        },
        { status: 400 }
      );
    }

    const village = await updateVillageStatus(id, body.isActive);

    return NextResponse.json(
      {
        success: true,
        message: "Village status updated successfully.",
        village,
      },
      { status: 200 }
    );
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

    console.error("Update Village Status API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update village status.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Delete village
export async function DELETE(
  request: NextRequest,
  { params }: RouteContext
) {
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

    const { id } = await params;

    await deleteVillage(id);

    return NextResponse.json(
      {
        success: true,
        message: "Village deleted successfully.",
      },
      { status: 200 }
    );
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

    console.error("Delete Village API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete village.",
      },
      { status: 500 }
    );
  }
}
