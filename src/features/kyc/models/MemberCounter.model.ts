
import mongoose, { Schema, Model } from "mongoose";

export interface IMemberCounter {
  _id: string;
  sequence: number;
}

const MemberCounterSchema = new Schema<IMemberCounter>(
  {
    _id: {
      type: String,
      required: true,
    },

    sequence: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
    },
  },
  {
    versionKey: false,
  }
);

const MemberCounter: Model<IMemberCounter> =
  mongoose.models.MemberCounter ||
  mongoose.model<IMemberCounter>(
    "MemberCounter",
    MemberCounterSchema
  );

export default MemberCounter;
