
import mongoose, {
  Schema,
  Document,
  Model,
  Types,
} from "mongoose";

export interface IGroup extends Document {
  groupId: string;
  groupName: string;
  groupNumber: number;
  center: Types.ObjectId;
  memberCount: number;
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const GroupSchema = new Schema<IGroup>(
  {
    groupId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      immutable: true,
    },

    groupName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    groupNumber: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
    },

    center: {
      type: Schema.Types.ObjectId,
      ref: "Center",
      required: true,
      index: true,
    },

    memberCount: {
      type: Number,
      required: true,
      default: 0,
      min: 0,
      max: 10,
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

// One Group Number per Center
GroupSchema.index(
  { center: 1, groupNumber: 1 },
  { unique: true }
);

// Unique Group ID
GroupSchema.index(
  { groupId: 1 },
  { unique: true }
);

const Group: Model<IGroup> =
  mongoose.models.Group ||
  mongoose.model<IGroup>("Group", GroupSchema);

export default Group;
