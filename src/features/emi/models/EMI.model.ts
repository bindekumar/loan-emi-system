
import mongoose, {
  Document,
  Model,
  Schema,
  Types,
} from "mongoose";

export type EMIStatus =
  | "pending"
  | "paid"
  | "partial"
  | "overdue";

export interface IEMI extends Document {
  emiId: string;

  loan: Types.ObjectId;
  member: Types.ObjectId;

  installmentNumber: number;

  dueDate: Date;

  principalAmount: number;
  interestAmount: number;
  emiAmount: number;

  paidAmount: number;
  outstandingAmount: number;

  status: EMIStatus;

  paidAt?: Date;

  createdAt: Date;
  updatedAt: Date;
}

const EMISchema = new Schema<IEMI>(
  {
    emiId: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      trim: true,
      index: true,
    },

    loan: {
      type: Schema.Types.ObjectId,
      ref: "Loan",
      required: true,
      immutable: true,
      index: true,
    },

    member: {
      type: Schema.Types.ObjectId,
      ref: "Member",
      required: true,
      immutable: true,
      index: true,
    },

    installmentNumber: {
      type: Number,
      required: true,
      min: 1,
      immutable: true,
    },

    dueDate: {
      type: Date,
      required: true,
      index: true,
    },

    principalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    interestAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    emiAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    outstandingAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    status: {
      type: String,
      enum: ["pending", "paid", "partial", "overdue"],
      default: "pending",
      index: true,
    },

    paidAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate installments for the same loan.
EMISchema.index(
  {
    loan: 1,
    installmentNumber: 1,
  },
  {
    unique: true,
  }
);

// Useful indexes for EMI collection and overdue reports.
EMISchema.index({
  member: 1,
  status: 1,
  dueDate: 1,
});

EMISchema.index({
  status: 1,
  dueDate: 1,
});

const EMI: Model<IEMI> =
  mongoose.models.EMI ||
  mongoose.model<IEMI>("EMI", EMISchema);

export default EMI;
