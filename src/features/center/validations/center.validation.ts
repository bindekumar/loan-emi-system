
import { z } from "zod";

export const createCenterSchema = z.object({
  centerName: z
    .string()
    .trim()
    .min(2, "Center name must be at least 2 characters.")
    .max(100, "Center name cannot exceed 100 characters."),

  villageId: z
    .string()
    .regex(
      /^[a-f\d]{24}$/i,
      "Please select a valid village."
    ),

  address: z
    .string()
    .trim()
    .max(300, "Address cannot exceed 300 characters.")
    .optional()
    .default(""),

  pincode: z
    .string()
    .trim()
    .regex(
      /^\d{6}$/,
      "Please enter a valid 6-digit pincode."
    ),
});

export type CreateCenterInput = z.infer<
  typeof createCenterSchema
>;
