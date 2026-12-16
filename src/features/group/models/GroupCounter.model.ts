
import mongoose, { Schema, Model } from "mongoose";

export interface IGroupCounter {
  _id: string;
  sequence: number;
}

const GroupCounterSchema = new Schema<IGroupCounter>(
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

const GroupCounter: Model<IGroupCounter> =
  mongoose.models.GroupCounter ||
  mongoose.model<IGroupCounter>(
    "GroupCounter",
    GroupCounterSchema
  );

export default GroupCounter;
