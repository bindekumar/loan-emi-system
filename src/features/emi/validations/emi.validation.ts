
import { z } from "zod";

export const emiIdSchema = z.object({
  id: z.string().regex(
    /^[0-9a-fA-F]{24}$/,
    "Invalid EMI ID."
  ),
});

export const emiListQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),

  limit: z.coerce.number().int().min(1).max(100).default(10),

  status: z
    .enum(["pending", "paid", "partial", "overdue"])
    .optional(),

  search: z
    .string()
    .trim()
    .max(100, "Search text is too long.")
    .optional(),
});

export const emiPaymentSchema = z.object({
  emiId: z
    .string()
    .regex(/^[0-9a-fA-F]{24}$/, "Invalid EMI ID."),

  amount: z
    .number()
    .positive("Payment amount must be greater than zero.")
    .finite("Invalid payment amount.")
    .max(10000000, "Payment amount is too large."),
});

export type EMIIdInput = z.infer<typeof emiIdSchema>;

export type EMIListQueryInput = z.infer<
  typeof emiListQuerySchema
>;

export type EMIPaymentInput = z.infer<
  typeof emiPaymentSchema
>;
