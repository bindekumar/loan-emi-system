
import { z } from "zod";

export const createBranchSchema = z.object({
  branchName: z
    .string()
    .trim()
    .min(3, "Branch name must be at least 3 characters.")
    .max(100, "Branch name is too long."),

  branchCode: z
    .string()
    .trim()
    .min(2, "Branch code is required.")
    .max(20, "Branch code is too long.")
    .regex(
      /^[A-Za-z0-9-]+$/,
      "Branch code can contain only letters, numbers and hyphens."
    ),

  address: z
    .string()
    .trim()
    .min(5, "Please enter a valid branch address.")
    .max(300, "Address is too long."),

  city: z
    .string()
    .trim()
    .min(2, "City is required.")
    .max(100),

  state: z
    .string()
    .trim()
    .min(2, "State is required.")
    .max(100),

  pincode: z
    .string()
    .trim()
    .regex(/^[0-9]{6}$/, "Enter a valid 6-digit PIN code."),

  contactNumber: z
    .string()
    .trim()
    .regex(/^[6-9][0-9]{9}$/, "Enter a valid 10-digit mobile number."),
});

export type CreateBranchInput = z.infer<
  typeof createBranchSchema
>;
