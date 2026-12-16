
import { NextRequest, NextResponse } from "next/server";
import { ZodError } from "zod";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import {
  createGroup,
  getAllGroups,
  GroupServiceError,
} from "@/src/features/group/services/group.service";

// GET: Fetch Groups
export async function GET(request: NextRequest) {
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

    const { searchParams } = new URL(request.url);

    const page = Number(searchParams.get("page") ?? 1);
    const limit = Number(searchParams.get("limit") ?? 10);
    const centerId = searchParams.get("centerId") ?? undefined;

    const result = await getAllGroups(
      page,
      limit,
      centerId
    );

    return NextResponse.json(result, { status: 200 });
  } catch (error) {
    console.error("GET GROUPS ERROR:", error);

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
        message: "Unable to fetch groups.",
      },
      { status: 500 }
    );
  }
}

// POST: Create Group
export async function POST(request: NextRequest) {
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

    const body = await request.json();

    const result = await createGroup(body);

    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    console.error("CREATE GROUP ERROR:", error);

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
        message: "Unable to create group.",
      },
      { status: 500 }
    );
  }
}
