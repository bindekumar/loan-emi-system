
import { z } from "zod";

export const createVillageSchema = z.object({
  villageName: z
    .string()
    .trim()
    .min(2, "Village name must be at least 2 characters.")
    .max(100, "Village name is too long."),

  branchId: z
    .string()
    .trim()
    .regex(
      /^[a-f\d]{24}$/i,
      "Please select a valid branch."
    ),

  address: z
    .string()
    .trim()
    .min(5, "Please enter a valid village address.")
    .max(300, "Address is too long."),

  pincode: z
    .string()
    .trim()
    .regex(
      /^[0-9]{6}$/,
      "Enter a valid 6-digit PIN code."
    ),
});

export type CreateVillageInput = z.infer<
  typeof createVillageSchema
>;
