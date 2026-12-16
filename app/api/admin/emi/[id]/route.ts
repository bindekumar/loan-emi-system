
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { connectToDatabase } from "@/src/infrastructure/database/connection";

import { getEMIById } from "@/src/features/emi/services/emi.service";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
    // Admin authentication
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

    await connectToDatabase();

    // Get EMI ID
    const { id } = await params;

    // Fetch EMI details
    const emi = await getEMIById(id);

    if (!emi) {
      return NextResponse.json(
        {
          success: false,
          message: "EMI record not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        emi,
      },
      { status: 200 }
    );
  } catch (error) {
    console.error("EMI details API error:", error);

    return NextResponse.json(
      {
        success: false,
        message:
          error instanceof Error
            ? error.message
            : "Unable to fetch EMI details.",
      },
      { status: 400 }
    );
  }
}
