
import mongoose, { Schema, Types, Model } from "mongoose";

export type LoanStatus =
  | "pending"
  | "approved"
  | "rejected"
  | "disbursed"
  | "closed";

export type InterestType = "reducing" | "flat";

export interface ILoan {
  loanId: string;
  member: Types.ObjectId;

  principalAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  interestType: InterestType;

  emiAmount: number;
  totalInterest: number;
  totalPayable: number;

  purpose: string;
  status: LoanStatus;

  appliedBy: Types.ObjectId;

  approvedBy?: Types.ObjectId;
  approvedAt?: Date;
  rejectionReason?: string;

  disbursedBy?: Types.ObjectId;
  disbursedAt?: Date;
  disbursementReference?: string;

  outstandingAmount: number;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const LoanSchema = new Schema<ILoan>(
  {
    loanId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
    },

    member: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      immutable: true,
      index: true,
    },

    principalAmount: {
      type: Number,
      required: true,
      min: 1,
    },

    annualInterestRate: {
      type: Number,
      required: true,
      min: 0,
      max: 100,
    },

    durationMonths: {
      type: Number,
      required: true,
      min: 1,
      max: 120,
    },

    interestType: {
      type: String,
      enum: ["reducing", "flat"],
      required: true,
      default: "reducing",
    },

    emiAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    totalInterest: {
      type: Number,
      required: true,
      min: 0,
    },

    totalPayable: {
      type: Number,
      required: true,
      min: 1,
    },

    purpose: {
      type: String,
      required: true,
      trim: true,
      minlength: 3,
      maxlength: 500,
    },

    status: {
      type: String,
      enum: [
        "pending",
        "approved",
        "rejected",
        "disbursed",
        "closed",
      ],
      default: "pending",
      required: true,
      index: true,
    },

    appliedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      immutable: true,
    },

    approvedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    approvedAt: Date,

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    disbursedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    disbursedAt: Date,

    disbursementReference: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    outstandingAmount: {
      type: Number,
      required: true,
      min: 0,
      default: 0,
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

LoanSchema.index({ member: 1, status: 1 });
LoanSchema.index({ createdAt: -1 });

const Loan: Model<ILoan> =
  mongoose.models.Loan ||
  mongoose.model<ILoan>("Loan", LoanSchema);

export default Loan;
