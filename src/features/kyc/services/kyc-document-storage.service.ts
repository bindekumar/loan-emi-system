
import mongoose from "mongoose";
import { GridFSBucket, ObjectId } from "mongodb";
import { Readable } from "node:stream";
import { pipeline } from "node:stream/promises";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

const BUCKET_NAME = "kyc_documents";
const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_MIME_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
] as const;

interface UploadKycDocumentInput {
  buffer: Buffer;
  originalName: string;
  mimeType: string;
  memberId: string;
}

interface UploadKycDocumentResult {
  storageId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
}

interface DownloadKycDocumentResult {
  stream: ReturnType<GridFSBucket["openDownloadStream"]>;
  fileName: string;
  mimeType: string;
}

async function getKycBucket(): Promise<GridFSBucket> {
  await connectToDatabase();

  const database = mongoose.connection.db;

  if (!database) {
    throw new Error("Database connection is not available.");
  }

  return new GridFSBucket(database, {
    bucketName: BUCKET_NAME,
  });
}

/**
 * Upload KYC document to MongoDB GridFS.
 */
export async function uploadKycDocument(
  input: UploadKycDocumentInput
): Promise<UploadKycDocumentResult> {
  const {
    buffer,
    originalName,
    mimeType,
    memberId,
  } = input;

  if (!mongoose.Types.ObjectId.isValid(memberId)) {
    throw new Error("Invalid member ID.");
  }

  if (!buffer || buffer.length === 0) {
    throw new Error("Document file is empty.");
  }

  if (buffer.length > MAX_FILE_SIZE) {
    throw new Error("Document size cannot exceed 5 MB.");
  }

  if (
    !ALLOWED_MIME_TYPES.includes(
      mimeType as (typeof ALLOWED_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Unsupported document file type.");
  }

  const bucket = await getKycBucket();

  const safeFileName = originalName
    .replace(/[/\\]/g, "_")
    .replace(/[^\w.\- ]/g, "_")
    .slice(0, 255);

  const uploadStream = bucket.openUploadStream(
    safeFileName || "kyc-document",
    {
      metadata: {
        memberId: new ObjectId(memberId),
        contentType: mimeType,
        uploadedAt: new Date(),
      },
    }
  );

  try {
    await pipeline(
      Readable.from(buffer),
      uploadStream
    );

    return {
      storageId: uploadStream.id.toString(),
      fileName: safeFileName || "kyc-document",
      fileSize: buffer.length,
      mimeType,
    };
  } catch (error) {
    try {
      await bucket.delete(uploadStream.id);
    } catch {
      // Preserve the original upload error.
    }

    throw error;
  }
}

/**
 * Download KYC document from MongoDB GridFS.
 */
export async function downloadKycDocumentFile(
  storageId: string
): Promise<DownloadKycDocumentResult> {
  if (!mongoose.Types.ObjectId.isValid(storageId)) {
    throw new Error("Invalid document storage ID.");
  }

  const bucket = await getKycBucket();
  const objectId = new ObjectId(storageId);

  const files = await bucket
    .find({ _id: objectId })
    .toArray();

  if (files.length === 0) {
    throw new Error("KYC document file not found.");
  }

  const file = files[0];
  const mimeType = file.metadata?.contentType;

  if (
    typeof mimeType !== "string" ||
    !ALLOWED_MIME_TYPES.includes(
      mimeType as (typeof ALLOWED_MIME_TYPES)[number]
    )
  ) {
    throw new Error("Unsupported document content type.");
  }

  return {
    stream: bucket.openDownloadStream(objectId),
    fileName: file.filename,
    mimeType,
  };
}

/**
 * Delete KYC document from MongoDB GridFS.
 */
export async function deleteKycDocumentFile(
  storageId: string
): Promise<void> {
  if (!mongoose.Types.ObjectId.isValid(storageId)) {
    throw new Error("Invalid document storage ID.");
  }

  const bucket = await getKycBucket();

  await bucket.delete(new ObjectId(storageId));
}
