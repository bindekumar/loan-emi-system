
import mongoose, { Schema, Model } from "mongoose";

export interface ICenterCounter {
  _id: string;
  sequence: number;
}

const CenterCounterSchema = new Schema<ICenterCounter>(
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

const CenterCounter: Model<ICenterCounter> =
  mongoose.models.CenterCounter ||
  mongoose.model<ICenterCounter>(
    "CenterCounter",
    CenterCounterSchema
  );

export default CenterCounter;
