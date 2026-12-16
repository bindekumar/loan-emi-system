
import { z } from "zod";

const mobileRegex = /^[6-9]\d{9}$/;
const pincodeRegex = /^[1-9]\d{5}$/;

const nameSchema = z
  .string()
  .trim()
  .min(2, "Name must be at least 2 characters.")
  .max(100, "Name cannot exceed 100 characters.");

const optionalNameSchema = z
  .string()
  .trim()
  .max(100, "Name cannot exceed 100 characters.")
  .optional()
  .or(z.literal(""));

export const createKYCSchema = z.object({
  fullName: nameSchema,

  fatherName: nameSchema,

  motherName: optionalNameSchema,

  dateOfBirth: z
    .string()
    .min(1, "Date of birth is required.")
    .refine((value) => {
      const date = new Date(`${value}T00:00:00`);

      if (Number.isNaN(date.getTime())) {
        return false;
      }

      const today = new Date();
      today.setHours(0, 0, 0, 0);

      return date < today;
    }, "Please enter a valid past date of birth."),

  gender: z.enum(["male", "female", "other"], {
    error: "Please select a valid gender.",
  }),

  mobile: z
    .string()
    .trim()
    .regex(mobileRegex, "Please enter a valid 10-digit mobile number."),

  alternateMobile: z
    .string()
    .trim()
    .regex(
      mobileRegex,
      "Please enter a valid alternate mobile number."
    )
    .optional()
    .or(z.literal("")),

  email: z
    .string()
    .trim()
    .email("Please enter a valid email address.")
    .max(150)
    .optional()
    .or(z.literal("")),

  aadhaarNumber: z
    .string()
    .regex(
      /^\d{12}$/,
      "Aadhaar number must contain exactly 12 digits."
    ),

  panNumber: z
    .string()
    .trim()
    .toUpperCase()
    .regex(
      /^[A-Z]{5}[0-9]{4}[A-Z]$/,
      "Please enter a valid PAN number."
    )
    .optional()
    .or(z.literal("")),

  address: z.object({
    houseNumber: z.string().trim().max(100).optional().or(z.literal("")),

    street: z.string().trim().max(150).optional().or(z.literal("")),

    landmark: z.string().trim().max(150).optional().or(z.literal("")),

    villageName: z
      .string()
      .trim()
      .min(2, "Village name is required.")
      .max(100),

    postOffice: z.string().trim().max(100).optional().or(z.literal("")),

    policeStation: z.string().trim().max(100).optional().or(z.literal("")),

    district: z
      .string()
      .trim()
      .min(2, "District is required.")
      .max(100),

    state: z
      .string()
      .trim()
      .min(2, "State is required.")
      .max(100),

    pincode: z
      .string()
      .trim()
      .regex(pincodeRegex, "Please enter a valid 6-digit PIN code."),
  }),

  centerId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Please select a valid center."),
});

export type CreateKYCInput = z.infer<typeof createKYCSchema>;

export const updateKYCStatusSchema = z.object({
  kycStatus: z.enum(["verified", "rejected"], {
    error: "Please select a valid KYC status.",
  }),

  rejectionReason: z
    .string()
    .trim()
    .max(500, "Rejection reason cannot exceed 500 characters.")
    .optional(),
}).superRefine((data, ctx) => {
  if (data.kycStatus === "rejected" && !data.rejectionReason?.trim()) {
    ctx.addIssue({
      code: "custom",
      path: ["rejectionReason"],
      message: "Rejection reason is required.",
    });
  }
});

export type UpdateKYCStatusInput = z.infer<
  typeof updateKYCStatusSchema
>;
