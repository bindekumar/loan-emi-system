
import mongoose, { Schema, Model } from "mongoose";

export interface ILoanCounter {
  name: string;
  sequence: number;
}

const LoanCounterSchema = new Schema<ILoanCounter>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      immutable: true,
      default: "loan",
    },

    sequence: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

const LoanCounter: Model<ILoanCounter> =
  mongoose.models.LoanCounter ||
  mongoose.model<ILoanCounter>(
    "LoanCounter",
    LoanCounterSchema
  );

export default LoanCounter;
