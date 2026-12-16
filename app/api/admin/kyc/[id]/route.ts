
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import KYCService from "@/src/features/kyc/services/kyc.service";
import {
  updateKYCStatusSchema,
} from "@/src/features/kyc/validations/kyc.validation";

// export const dynamic = "force-dynamic";

interface RouteContext {
  params: Promise<{
    id: string;
  }>;
}

// GET SINGLE MEMBER DETAILS
export async function GET(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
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

    const { id } = await params;

    const member = await KYCService.getMemberById(id);

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        member,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("KYC GET DETAILS API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch Member details.",
      },
      { status: 500 }
    );
  }
}

// UPDATE KYC STATUS
export async function PATCH(
  request: NextRequest,
  { params }: RouteContext
) {
  try {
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

    const { id } = await params;

    const body: unknown = await request.json();

    const validation = updateKYCStatusSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid KYC status information.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const member = await KYCService.updateKYCStatus(
      id,
      validation.data,
      adminId
    );

    if (!member) {
      return NextResponse.json(
        {
          success: false,
          message: "Member not found or invalid Member ID.",
        },
        { status: 404 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message:
          validation.data.kycStatus === "verified"
            ? "KYC verified successfully."
            : "KYC rejected successfully.",
        member,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("KYC UPDATE STATUS API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to update KYC status.",
      },
      { status: 500 }
    );
  }
}
