
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import KYCService from "@/src/features/kyc/services/kyc.service";
import { createKYCSchema } from "@/src/features/kyc/validations/kyc.validation";

// export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;

    const pageValue = Number(searchParams.get("page") ?? 1);
    const limitValue = Number(searchParams.get("limit") ?? 10);

    if (
      !Number.isInteger(pageValue) ||
      !Number.isInteger(limitValue) ||
      pageValue < 1 ||
      limitValue < 1 ||
      limitValue > 50
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid pagination parameters.",
        },
        { status: 400 }
      );
    }

    const result = await KYCService.getMembers(
      pageValue,
      limitValue
    );

    return NextResponse.json(
      {
        success: true,
        members: result.members,
        pagination: result.pagination,
      },
      { status: 200 }
    );
  } catch (error: unknown) {
    console.error("KYC GET API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to fetch KYC records.",
      },
      { status: 500 }
    );
  }
}

export async function POST(request: NextRequest) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const body: unknown = await request.json();
    const validation = createKYCSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json(
        {
          success: false,
          message: "Please correct the submitted KYC information.",
          errors: validation.error.flatten(),
        },
        { status: 400 }
      );
    }

    const member = await KYCService.createMember(validation.data);

    return NextResponse.json(
      {
        success: true,
        message: "KYC submitted and Group assigned successfully.",
        member: {
          _id: member._id.toString(),
          memberId: member.memberId,
          fullName: member.fullName,
          mobile: member.mobile,
          center: member.center.toString(),
          group: member.group.toString(),
          kycStatus: member.kycStatus,
          createdAt: member.createdAt,
        },
      },
      { status: 201 }
    );
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (
        error.message ===
        "Selected Center is not active or does not exist."
      ) {
        return NextResponse.json(
          { success: false, message: error.message },
          { status: 400 }
        );
      }

      if (error.message === "No available Group found. Please create another Group.") {
        return NextResponse.json(
          { success: false, message: error.message },
          { status: 409 }
        );
      }
    }

    console.error("KYC POST API Error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to submit KYC. Please try again.",
      },
      { status: 500 }
    );
  }
}


