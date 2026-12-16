
import { NextRequest, NextResponse } from "next/server";
import { Readable } from "node:stream";
import mongoose from "mongoose";

import { verifyAdmin } from "@/src/features/auth/services/admin-guard.service";

import KycDocument from "@/src/features/kyc/models/KycDocument.model";

import {
  downloadKycDocumentFile,
  deleteKycDocumentFile,
} from "@/src/features/kyc/services/kyc-document-storage.service";

type RouteContext = {
  params: Promise<{ id: string }>;
};

/**
 * GET: Securely download KYC document
 */
export async function GET(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid document ID." },
        { status: 400 }
      );
    }

    const document = await KycDocument.findOne({
      _id: id,
      isActive: true,
    }).select("_id member storageId originalName mimeType");

    if (!document) {
      return NextResponse.json(
        { success: false, message: "KYC document not found." },
        { status: 404 }
      );
    }

    const file = await downloadKycDocumentFile(
      document.storageId.toString()
    );

    const safeFileName = document.originalName.replace(
      /[\r\n"\\]/g,
      "_"
    );

    const responseStream = Readable.toWeb(
      file.stream
    ) as ReadableStream;

    return new Response(responseStream, {
      status: 200,
      headers: {
        "Content-Type": document.mimeType,
        "Content-Disposition": `attachment; filename="${safeFileName}"`,
        "X-Content-Type-Options": "nosniff",
        "Cache-Control": "private, no-store, max-age=0",
        "Content-Security-Policy": "default-src 'none'; sandbox",
      },
    });
  } catch (error) {
    console.error("KYC document download error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to download KYC document.",
      },
      { status: 500 }
    );
  }
}

/**
 * DELETE: Soft delete document metadata and remove stored file
 */
export async function DELETE(
  request: NextRequest,
  context: RouteContext
) {
  try {
    const adminId = await verifyAdmin(request);

    if (!adminId) {
      return NextResponse.json(
        { success: false, message: "Unauthorized access." },
        { status: 401 }
      );
    }

    const { id } = await context.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return NextResponse.json(
        { success: false, message: "Invalid document ID." },
        { status: 400 }
      );
    }

    const document = await KycDocument.findOne({
      _id: id,
      isActive: true,
    });

    if (!document) {
      return NextResponse.json(
        { success: false, message: "KYC document not found." },
        { status: 404 }
      );
    }

    // Mark metadata inactive first.
    document.isActive = false;
    await document.save();

    try {
      await deleteKycDocumentFile(
        document.storageId.toString()
      );
    } catch (storageError) {
      // Restore metadata if file deletion fails.
      document.isActive = true;
      await document.save();

      throw storageError;
    }

    return NextResponse.json({
      success: true,
      message: "KYC document deleted successfully.",
    });
  } catch (error) {
    console.error("KYC document delete error:", error);

    return NextResponse.json(
      {
        success: false,
        message: "Unable to delete KYC document.",
      },
      { status: 500 }
    );
  }
}
