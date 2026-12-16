
import mongoose from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import Member from "@/src/features/kyc/models/Member.model";

import type {
  LoanEligibilityResult,
} from "../types/loan.types";

/**
 * Check whether a member is eligible
 * to apply for a loan.
 */
export async function checkLoanEligibility(
  memberId: string
): Promise<LoanEligibilityResult> {
  try {
    // Validate Member ID
    if (!mongoose.Types.ObjectId.isValid(memberId)) {
      return {
        eligible: false,
        reason: "Invalid Member ID.",
      };
    }

    await connectToDatabase();

    // Find active and KYC verified member
    const member = await Member.findOne({
      _id: memberId,
      isActive: true,
      kycStatus: "verified",
    })
      .select("_id memberId fullName kycStatus isActive")
      .lean();

    if (!member) {
      return {
        eligible: false,
        reason:
          "Member not found, inactive, or KYC is not verified.",
      };
    }

    return {
      eligible: true,
    };
  } catch (error) {
    console.error("Loan eligibility check failed:", error);

    throw new Error("Unable to check loan eligibility.");
  }
}
