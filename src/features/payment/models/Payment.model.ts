
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export type PaymentMethod =
  | "cash"
  | "upi"
  | "bank_transfer"
  | "cheque";

export type PaymentType = "full" | "partial";

export type PaymentStatus = "completed" | "reversed";

export interface IPayment extends Document {
  paymentId: string;

  emi: Types.ObjectId;
  loan: Types.ObjectId;
  member: Types.ObjectId;

  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  emiAmount: number;
  paidAmount: number;
  remainingAmount: number;

  transactionReference?: string;
  paymentDate: Date;
  collectedBy: Types.ObjectId;

  receiptNumber: string;
  notes?: string;

  reversedAt?: Date;
  reversedBy?: Types.ObjectId;
  reversalReason?: string;

  createdAt: Date;
  updatedAt: Date;
}

const PaymentSchema = new Schema<IPayment>(
  {
    paymentId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    emi: {
      type: Schema.Types.ObjectId,
      ref: "EMI",
      required: true,
      index: true,
    },

    loan: {
      type: Schema.Types.ObjectId,
      ref: "Loan",
      required: true,
      index: true,
    },

    member: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      index: true,
    },

    paymentType: {
      type: String,
      enum: ["full", "partial"],
      required: true,
    },

    paymentMethod: {
      type: String,
      enum: ["cash", "upi", "bank_transfer", "cheque"],
      required: true,
    },

    paymentStatus: {
      type: String,
      enum: ["completed", "reversed"],
      default: "completed",
      required: true,
      index: true,
    },

    emiAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paidAmount: {
      type: Number,
      required: true,
      min: 0.01,
    },

    remainingAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    transactionReference: {
      type: String,
      trim: true,
      sparse: true,
    },

    paymentDate: {
      type: Date,
      required: true,
      default: Date.now,
      index: true,
    },

    collectedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },

    receiptNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    notes: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    reversedAt: Date,

    reversedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    reversalReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

PaymentSchema.index({ member: 1, paymentDate: -1 });
PaymentSchema.index({ emi: 1, paymentDate: -1 });
PaymentSchema.index({ loan: 1, paymentDate: -1 });

const Payment: Model<IPayment> =
  mongoose.models.Payment ||
  mongoose.model<IPayment>("Payment", PaymentSchema);

export default Payment;
