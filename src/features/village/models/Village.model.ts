
import mongoose, { Schema, Model, Types } from "mongoose";

export interface IVillage {
  villageId: string;
  villageName: string;
  branch: Types.ObjectId;
  address: string;
  pincode: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const VillageSchema = new Schema<IVillage>(
  {
    villageId: {
      type: String,
      required: true,
      unique: true,
      index: true,
      trim: true,
    },

    villageName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    branch: {
      type: Schema.Types.ObjectId,
      ref: "Branch",
      required: true,
      index: true,
    },

    address: {
      type: String,
      required: true,
      trim: true,
      maxlength: 300,
    },

    pincode: {
      type: String,
      required: true,
      match: /^[0-9]{6}$/,
    },

    isActive: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Prevent duplicate village names inside the same branch.
VillageSchema.index(
  { branch: 1, villageName: 1 },
  { unique: true }
);

const Village: Model<IVillage> =
  mongoose.models.Village ||
  mongoose.model<IVillage>("Village", VillageSchema);

export default Village;
