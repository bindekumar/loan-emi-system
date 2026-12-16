
import mongoose, {
  Schema,
  Document,
  Model,
  Types,
} from "mongoose";

export type KYCStatus =
  | "pending"
  | "verified"
  | "rejected";

export type MemberGender =
  | "male"
  | "female"
  | "other";

export interface IMember extends Document {
  memberId: string;

  fullName: string;
  fatherName: string;
  motherName?: string;
  dateOfBirth: Date;
  gender: MemberGender;

  mobile: string;
  alternateMobile?: string;
  email?: string;

  aadhaarLast4?: string;
  panLast4?: string;

  address: {
    houseNumber?: string;
    street?: string;
    landmark?: string;
    villageName: string;
    postOffice?: string;
    policeStation?: string;
    district: string;
    state: string;
    pincode: string;
  };

  center: Types.ObjectId;
  group: Types.ObjectId;

  kycStatus: KYCStatus;
  rejectionReason?: string;
  verifiedAt?: Date;
  verifiedBy?: Types.ObjectId;

  isActive: boolean;

  createdAt: Date;
  updatedAt: Date;
}

const MemberSchema = new Schema<IMember>(
  {
    memberId: {
      type: String,
      required: true,
      unique: true,
      trim: true,
      immutable: true,
    },

    fullName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    fatherName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },

    motherName: {
      type: String,
      trim: true,
      maxlength: 100,
    },

    dateOfBirth: {
      type: Date,
      required: true,
    },

    gender: {
      type: String,
      enum: ["male", "female", "other"],
      required: true,
    },

    mobile: {
      type: String,
      required: true,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    alternateMobile: {
      type: String,
      trim: true,
      match: /^[6-9]\d{9}$/,
    },

    email: {
      type: String,
      trim: true,
      lowercase: true,
      maxlength: 150,
    },

    // Store only last 4 digits here.
    // Never store raw Aadhaar/PAN numbers in this model.
    aadhaarLast4: {
      type: String,
      match: /^\d{4}$/,
    },

    panLast4: {
      type: String,
      uppercase: true,
      match: /^[A-Z0-9]{4}$/,
    },

    address: {
      houseNumber: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      street: {
        type: String,
        trim: true,
        maxlength: 150,
      },

      landmark: {
        type: String,
        trim: true,
        maxlength: 150,
      },

      villageName: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
      },

      postOffice: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      policeStation: {
        type: String,
        trim: true,
        maxlength: 100,
      },

      district: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
      },

      state: {
        type: String,
        required: true,
        trim: true,
        maxlength: 100,
      },

      pincode: {
        type: String,
        required: true,
        match: /^[1-9]\d{5}$/,
      },
    },

    center: {
      type: Schema.Types.ObjectId,
      ref: "Center",
      required: true,
      index: true,
      immutable: true,
    },

    group: {
      type: Schema.Types.ObjectId,
      ref: "Group",
      required: true,
      index: true,
      immutable: true,
    },

    kycStatus: {
      type: String,
      enum: ["pending", "verified", "rejected"],
      default: "pending",
      required: true,
      index: true,
    },

    rejectionReason: {
      type: String,
      trim: true,
      maxlength: 500,
    },

    verifiedAt: {
      type: Date,
    },

    verifiedBy: {
      type: Schema.Types.ObjectId,
      ref: "User",
    },

    isActive: {
      type: Boolean,
      default: true,
      index: true,
    },
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

// Additional indexes
// memberId unique index is already defined in the field above.
MemberSchema.index({ center: 1, group: 1 });
MemberSchema.index({ fullName: 1, mobile: 1 });

const Member: Model<IMember> =
  mongoose.models.Member ||
  mongoose.model<IMember>("Member", MemberSchema);

export default Member;
