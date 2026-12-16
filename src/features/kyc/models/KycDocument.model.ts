
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type KYCDocumentType =
  | "aadhaar"
  | "pan"
  | "voter-id"
  | "address-proof"
  | "photo"
  | "other";

export interface IKycDocument extends Document {
  member: Types.ObjectId;
  documentType: KYCDocumentType;
  originalName: string;
  mimeType: string;
  fileSize: number;
  storageId: Types.ObjectId;
  uploadedBy: Types.ObjectId;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const KycDocumentSchema = new Schema<IKycDocument>(
  {
    member: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
      immutable: true,
    },

    documentType: {
      type: String,
      enum: [
        "aadhaar",
        "pan",
        "voter-id",
        "address-proof",
        "photo",
        "other",
      ],
      required: true,
    },

    originalName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },

    mimeType: {
      type: String,
      required: true,
      enum: [
        "application/pdf",
        "image/jpeg",
        "image/png",
        "image/webp",
      ],
    },

    fileSize: {
      type: Number,
      required: true,
      min: 1,
      max: 5 * 1024 * 1024,
    },

    storageId: {
      type: Schema.Types.ObjectId,
      required: true,
      immutable: true,
    },

    uploadedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

KycDocumentSchema.index({ member: 1, documentType: 1 });
KycDocumentSchema.index({ storageId: 1 }, { unique: true });

const KycDocument: Model<IKycDocument> =
  mongoose.models.KycDocument ||
  mongoose.model<IKycDocument>("KycDocument", KycDocumentSchema);

export default KycDocument;
