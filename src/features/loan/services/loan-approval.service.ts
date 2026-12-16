
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Loan from "../models/Loan.model";

/**
 * Approve a pending loan application.
 */
export async function approveLoan(
  loanId: string,
  adminId: string
) {
  await connectToDatabase();

  // Validate IDs
  if (
    !mongoose.Types.ObjectId.isValid(loanId) ||
    !mongoose.Types.ObjectId.isValid(adminId)
  ) {
    throw new Error("Invalid Loan ID or Admin ID.");
  }

  // Only pending loans can be approved.
  const loan = await Loan.findOneAndUpdate(
    {
      _id: new Types.ObjectId(loanId),
      status: "pending",
      isActive: true,
    },
    {
      $set: {
        status: "approved",
        approvedBy: new Types.ObjectId(adminId),
        approvedAt: new Date(),
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select(
      "loanId member principalAmount annualInterestRate durationMonths emiAmount totalPayable status approvedAt"
    )
    .lean();

  if (!loan) {
    throw new Error(
      "Loan not found, inactive, or already processed."
    );
  }

  return {
    _id: loan._id.toString(),
    loanId: loan.loanId,
    memberId: loan.member.toString(),
    principalAmount: loan.principalAmount,
    annualInterestRate: loan.annualInterestRate,
    durationMonths: loan.durationMonths,
    emiAmount: loan.emiAmount,
    totalPayable: loan.totalPayable,
    status: loan.status,
    approvedAt: loan.approvedAt,
  };
}
