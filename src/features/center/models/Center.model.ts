
import mongoose, { Schema, Document, Model, Types } from "mongoose";

export interface ICenter extends Document {
  centerId: string;
  centerName: string;
  village: Types.ObjectId;
  address: string;
  pincode: string;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const CenterSchema = new Schema<ICenter>(
  {
    centerId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      immutable: true,
    },

    centerName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    village: {
      type: Schema.Types.ObjectId,
      ref: "Village",
      required: true,
      index: true,
    },

    address: {
      type: String,
      trim: true,
      default: "",
      maxlength: 300,
    },

    pincode: {
      type: String,
      trim: true,
      match: [/^\d{6}$/, "Please enter a valid 6-digit pincode."],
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

// Same center name cannot be repeated inside the same village.
CenterSchema.index(
  { village: 1, centerName: 1 },
  { unique: true }
);

const Center: Model<ICenter> =
  mongoose.models.Center ||
  mongoose.model<ICenter>("Center", CenterSchema);

export default Center;
