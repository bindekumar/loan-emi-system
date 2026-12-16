
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  getGroupById,
  updateGroup,
  updateGroupStatus,
  deleteGroup,
  GroupServiceError,
} from "@/src/features/group/services/group.service";

interface RouteContext {
  params: Promise<{ id: string }>;
}

// GET: View Group Details
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const group = await getGroupById(id);

    return NextResponse.json(
      {
        success: true,
        group,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("GET GROUP DETAILS ERROR:", error);

    if (error instanceof GroupServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch group details.",
      },
      { status: 500 }
    );
  }
}

// PUT: Update Group
export async function PUT(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    const result = await updateGroup(id, body);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("UPDATE GROUP ERROR:", error);

    if (error instanceof GroupServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    if (error instanceof ZodError) {
      return NextResponse.json(
        {
          success: false,
          message: error.issues[0]?.message ?? "Invalid input.",
          errors: error.issues,
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update group.",
      },
      { status: 500 }
    );
  }
}

// PATCH: Activate / Deactivate Group
export async function PATCH(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    const { id } = await context.params;
    const body = await request.json();

    if (typeof body.isActive !== "boolean") {
      return NextResponse.json(
        {
          success: false,
          message: "isActive must be a boolean.",
        },
        { status: 400 }
      );
    }

    const result = await updateGroupStatus(
      id,
      body.isActive
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("UPDATE GROUP STATUS ERROR:", error);

    if (error instanceof GroupServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update group status.",
      },
      { status: 500 }
    );
  }
}

// DELETE: Delete Group
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const admin = await verifyAdmin(request);

    if (!admin) {
      return NextResponse.json(
        {
          success: false,
          message: "Unauthorized access.",
        },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    const result = await deleteGroup(id);

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("DELETE GROUP ERROR:", error);

    if (error instanceof GroupServiceError) {
      return NextResponse.json(
        {
          success: false,
          message: error.message,
        },
        { status: error.statusCode }
      );
    }

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete group.",
      },
      { status: 500 }
    );
  }
}
