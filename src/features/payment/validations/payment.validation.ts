
import { z } from "zod";

export const collectPaymentSchema = z.object({
  emiId: z
    .string()
    .regex(/^[a-f\d]{24}$/i, "Invalid EMI ID."),

  amount: z
    .number()
    .positive("Payment amount must be greater than zero.")
    .max(10000000, "Payment amount is too large.")
    .refine(
      (value) => Number.isFinite(value) && Number.isInteger(value * 100),
      "Payment amount can have maximum 2 decimal places."
    ),

  paymentMethod: z.enum([
    "cash",
    "upi",
    "bank_transfer",
    "cheque",
  ]),

  transactionReference: z
    .string()
    .trim()
    .max(100, "Transaction reference is too long.")
    .optional(),

  paymentDate: z.coerce.date().optional(),

  notes: z
    .string()
    .trim()
    .max(500, "Notes cannot exceed 500 characters.")
    .optional(),
});

export type CollectPaymentFormValues = z.infer<
  typeof collectPaymentSchema
>;
