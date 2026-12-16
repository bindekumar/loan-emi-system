
import mongoose, { Schema, Model } from "mongoose";

interface IBranchCounter {
  _id: string;
  sequence: number;
}

const BranchCounterSchema = new Schema<IBranchCounter>(
  {
    _id: {
      type: String,
      required: true,
    },
    sequence: {
      type: Number,
      required: true,
      default: 0,
    },
  },
  {
    versionKey: false,
  }
);

const BranchCounter: Model<IBranchCounter> =
  mongoose.models.BranchCounter ||
  mongoose.model<IBranchCounter>(
    "BranchCounter",
    BranchCounterSchema
  );

export default BranchCounter;
