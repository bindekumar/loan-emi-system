
import mongoose, { Types } from "mongoose";

import Member from "../models/Member.model";
import KycDocument, {
  type KYCDocumentType,
} from "../models/KycDocument.model";

import {
  uploadKycDocument,
  deleteKycDocumentFile,
} from "./kyc-document-storage.service";

const MAX_FILE_SIZE = 5 * 1024 * 1024;

interface SaveKycDocumentInput {
  memberId: string;
  uploadedBy: string;
  documentType: KYCDocumentType;
  file: {
    buffer: Buffer;
    originalName: string;
    mimeType: string;
  };
}

function validateFileSignature(
  buffer: Buffer,
  mimeType: string
): boolean {
  if (mimeType === "application/pdf") {
    return buffer.subarray(0, 5).toString() === "%PDF-";
  }

  if (mimeType === "image/jpeg") {
    return (
      buffer.length >= 3 &&
      buffer[0] === 0xff &&
      buffer[1] === 0xd8 &&
      buffer[2] === 0xff
    );
  }

  if (mimeType === "image/png") {
    return (
      buffer.length >= 8 &&
      buffer.subarray(0, 8).equals(
        Buffer.from([
          0x89, 0x50, 0x4e, 0x47,
          0x0d, 0x0a, 0x1a, 0x0a,
        ])
      )
    );
  }

  if (mimeType === "image/webp") {
    return (
      buffer.length >= 12 &&
      buffer.subarray(0, 4).toString() === "RIFF" &&
      buffer.subarray(8, 12).toString() === "WEBP"
    );
  }

  return false;
}

export async function saveKycDocument(
  input: SaveKycDocumentInput
) {
  const { memberId, uploadedBy, documentType, file } = input;

  if (!Types.ObjectId.isValid(memberId)) {
    throw new Error("Invalid member ID.");
  }

  if (!Types.ObjectId.isValid(uploadedBy)) {
    throw new Error("Invalid uploader ID.");
  }

  if (!file?.buffer || file.buffer.length === 0) {
    throw new Error("Please select a document.");
  }

  if (file.buffer.length > MAX_FILE_SIZE) {
    throw new Error("Document size cannot exceed 5 MB.");
  }

  if (!validateFileSignature(file.buffer, file.mimeType)) {
    throw new Error("File content does not match the selected file type.");
  }

  const member = await Member.findOne({
    _id: memberId,
    isActive: true,
  }).select("_id");

  if (!member) {
    throw new Error("Active member not found.");
  }

  let storageId: string | null = null;

  try {
    const uploadedFile = await uploadKycDocument({
      buffer: file.buffer,
      originalName: file.originalName,
      mimeType: file.mimeType,
      memberId,
    });

    storageId = uploadedFile.storageId;

    const document = await KycDocument.create({
      member: member._id,
      documentType,
      originalName: uploadedFile.fileName,
      mimeType: uploadedFile.mimeType,
      fileSize: uploadedFile.fileSize,
      storageId: new Types.ObjectId(uploadedFile.storageId),
      uploadedBy: new Types.ObjectId(uploadedBy),
      isActive: true,
    });

    return {
      id: document._id.toString(),
      memberId: document.member.toString(),
      documentType: document.documentType,
      originalName: document.originalName,
      mimeType: document.mimeType,
      fileSize: document.fileSize,
      createdAt: document.createdAt,
    };
  } catch (error) {
    if (storageId) {
      try {
        await deleteKycDocumentFile(storageId);
      } catch {
        // Original error is more important.
      }
    }

    throw error;
  }
}
