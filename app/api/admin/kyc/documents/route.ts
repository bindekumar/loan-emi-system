
import { NextRequest, NextResponse } from "next/server";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";
import { saveKycDocument } from "@/src/features/kyc/services/kyc-document.service";

import type { KYCDocumentType } from "@/src/features/kyc/models/KycDocument.model";

//export const runtime = "nodejs";

const ALLOWED_DOCUMENT_TYPES: KYCDocumentType[] = [
  "aadhaar",
  "pan",
  "voter-id",
  "address-proof",
  "photo",
  "other",
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

export async function POST(request: NextRequest) {
  try {
    // 1. Admin authentication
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

    // 2. Read multipart form data
    const formData = await request.formData();

    const memberId = formData.get("memberId");
    const documentType = formData.get("documentType");
    const uploadedFile = formData.get("file");

    if (
      typeof memberId !== "string" ||
      typeof documentType !== "string" ||
      !(uploadedFile instanceof File)
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Member ID, document type and file are required.",
        },
        { status: 400 }
      );
    }

    // 3. Validate document type
    if (
      !ALLOWED_DOCUMENT_TYPES.includes(
        documentType as KYCDocumentType
      )
    ) {
      return NextResponse.json(
        {
          success: false,
          message: "Invalid document type.",
        },
        { status: 400 }
      );
    }

    // 4. Validate file size
    if (uploadedFile.size === 0 || uploadedFile.size > MAX_FILE_SIZE) {
      return NextResponse.json(
        {
          success: false,
          message: "File must be between 1 byte and 5 MB.",
        },
        { status: 400 }
      );
    }

    // 5. Convert file to Buffer
    const buffer = Buffer.from(
      await uploadedFile.arrayBuffer()
    );

    // 6. Save document securely
    const document = await saveKycDocument({
      memberId,
      uploadedBy: adminId,
      documentType: documentType as KYCDocumentType,
      file: {
        buffer,
        originalName: uploadedFile.name,
        mimeType: uploadedFile.type,
      },
    });

    return NextResponse.json(
      {
        success: true,
        message: "KYC document uploaded successfully.",
        document,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("KYC document upload error:", error);

    const message =
      error instanceof Error
        ? error.message
        : "Unable to upload KYC document.";

    return NextResponse.json(
      {
        success: false,
        message,
      },
      { status: 400 }
    );
  }
}
