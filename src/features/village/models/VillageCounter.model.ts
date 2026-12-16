
import mongoose, { Schema, Model } from "mongoose";

interface IVillageCounter {
  _id: string;
  sequence: number;
}

const VillageCounterSchema = new Schema<IVillageCounter>(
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

const VillageCounter: Model<IVillageCounter> =
  mongoose.models.VillageCounter ||
  mongoose.model<IVillageCounter>(
    "VillageCounter",
    VillageCounterSchema
  );

export default VillageCounter;
