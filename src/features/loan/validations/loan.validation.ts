
import { z } from "zod";

// Loan Application Validation
export const createLoanSchema = z.object({
  memberId: z
    .string()
    .trim()
    .regex(/^[a-fA-F0-9]{24}$/, "Invalid Member ID"),

  principalAmount: z
    .number()
    .positive("Loan amount must be greater than zero")
    .min(1000, "Minimum loan amount is ₹1,000")
    .max(10000000, "Maximum loan amount is ₹1 crore"),

  annualInterestRate: z
    .number()
    .min(0, "Interest rate cannot be negative")
    .max(100, "Maximum interest rate is 100%"),

  durationMonths: z
    .number()
    .int("Duration must be a whole number")
    .min(1, "Minimum duration is 1 month")
    .max(120, "Maximum duration is 120 months"),

  interestType: z.enum(["reducing", "flat"]),

  purpose: z
    .string()
    .trim()
    .min(3, "Please enter loan purpose")
    .max(500, "Loan purpose cannot exceed 500 characters"),
});

// Loan Rejection Validation
export const rejectLoanSchema = z.object({
  rejectionReason: z
    .string()
    .trim()
    .min(3, "Rejection reason is required")
    .max(500, "Rejection reason cannot exceed 500 characters"),
});

// Loan Disbursement Validation
export const disburseLoanSchema = z.object({
  disbursementReference: z
    .string()
    .trim()
    .min(1, "Transaction reference is required")
    .max(100, "Reference cannot exceed 100 characters"),
});

// Export inferred types
export type CreateLoanFormValues = z.infer<
  typeof createLoanSchema
>;

export type CreateLoanSchema = CreateLoanFormValues;

export type RejectLoanSchema = z.infer<
  typeof rejectLoanSchema
>;

export type DisburseLoanSchema = z.infer<
  typeof disburseLoanSchema
>;
