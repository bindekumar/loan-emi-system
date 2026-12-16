
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Loan from "../models/Loan.model";
import LoanCounter from "../models/LoanCounter.model";

import Member from "@/src/features/kyc/models/Member.model";

import { calculateLoanEMI } from "./loan-calculation.service";

import type { CreateLoanInput } from "../types/loan.types";

/**
 * Generate unique Loan ID using atomic counter.
 */
async function generateLoanId(): Promise<string> {
  const counter = await LoanCounter.findOneAndUpdate(
    { name: "loan" },
    {
      $inc: { sequence: 1 },
      $setOnInsert: { name: "loan" },
    },
    {
      new: true,
      upsert: true,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new Error("Unable to generate Loan ID.");
  }

  return `LOAN-${String(counter.sequence).padStart(6, "0")}`;
}

/**
 * Create a new Loan Application.
 */
export async function createLoanApplication(
  input: CreateLoanInput,
  adminId: string
) {
  await connectToDatabase();

  // Validate IDs
  if (
    !Types.ObjectId.isValid(input.memberId) ||
    !Types.ObjectId.isValid(adminId)
  ) {
    throw new Error("Invalid Member ID or Admin ID.");
  }

  // Check verified and active KYC Member
  const member = await Member.findOne({
    _id: input.memberId,
    isActive: true,
    kycStatus: "verified",
  })
    .select("_id memberId fullName")
    .lean();

  if (!member) {
    throw new Error(
      "Only active members with verified KYC can apply for a loan."
    );
  }

  // Calculate EMI automatically
  const calculation = calculateLoanEMI(
    input.principalAmount,
    input.annualInterestRate,
    input.durationMonths,
    input.interestType
  );

  // Generate unique Loan ID
  const loanId = await generateLoanId();

  // Save Loan Application
  const loan = await Loan.create({
    loanId,
    member: new Types.ObjectId(input.memberId),

    principalAmount: input.principalAmount,
    annualInterestRate: input.annualInterestRate,
    durationMonths: input.durationMonths,
    interestType: input.interestType,

    emiAmount: calculation.emiAmount,
    totalInterest: calculation.totalInterest,
    totalPayable: calculation.totalPayable,

    purpose: input.purpose,

    status: "pending",

    appliedBy: new Types.ObjectId(adminId),

    outstandingAmount: 0,
    isActive: true,
  });

  return {
    _id: loan._id.toString(),
    loanId: loan.loanId,
    memberId: loan.member.toString(),
    principalAmount: loan.principalAmount,
    annualInterestRate: loan.annualInterestRate,
    durationMonths: loan.durationMonths,
    interestType: loan.interestType,
    emiAmount: loan.emiAmount,
    totalInterest: loan.totalInterest,
    totalPayable: loan.totalPayable,
    purpose: loan.purpose,
    status: loan.status,
    createdAt: loan.createdAt,
  };
}
