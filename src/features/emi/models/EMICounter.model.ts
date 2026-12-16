
import mongoose, { Document, Model, Schema } from "mongoose";

export interface IEMICounter extends Document {
  name: string;
  sequence: number;
  createdAt: Date;
  updatedAt: Date;
}

const EMICounterSchema = new Schema<IEMICounter>(
  {
    name: {
      type: String,
      required: true,
      unique: true,
      default: "emi",
      immutable: true,
      trim: true,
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

const EMICounter: Model<IEMICounter> =
  mongoose.models.EMICounter ||
  mongoose.model<IEMICounter>(
    "EMICounter",
    EMICounterSchema
  );

export default EMICounter;
