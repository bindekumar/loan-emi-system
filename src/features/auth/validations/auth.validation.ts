import { z } from "zod";

export const registerSchema = z
  .object({
    name: z.string().trim().min(2, "Name must be at least 2 characters.").max(100),
    email: z.string().trim().email("Please enter a valid email.").toLowerCase(),
    phone: z
      .string()
      .trim()
      .regex(/^[6-9]\d{9}$/, "Please enter a valid 10-digit Indian mobile number."),
    password: z
      .string()
      .min(8, "Password must be at least 8 characters.")
      .max(72, "Password cannot exceed 72 characters.")
      .regex(/[A-Z]/, "Password must contain an uppercase letter.")
      .regex(/[a-z]/, "Password must contain a lowercase letter.")
      .regex(/[0-9]/, "Password must contain a number.")
      .regex(/[^A-Za-z0-9]/, "Password must contain a special character."),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match.",
    path: ["confirmPassword"],
  });

/**
 * Login mein role ki zaroorat nahi hai.
 * Backend email se user ka role khud identify karega.
 */
export const loginSchema = z.object({
  email: z.string().trim().email("Please enter a valid email.").toLowerCase(),
  password: z.string().min(1, "Password is required.").max(72),
});

export const staffApprovalSchema = z.object({
  staffId: z.string().min(1, "Staff ID is required."),
  status: z.enum(["approved", "rejected"]),
});

export type RegisterInput = z.infer<typeof registerSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
export type StaffApprovalInput = z.infer<typeof staffApprovalSchema>;