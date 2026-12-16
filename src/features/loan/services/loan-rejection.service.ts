
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import Loan from "../models/Loan.model";

/**
 * Reject a pending loan application.
 */
export async function rejectLoan(
  loanId: string,
  adminId: string,
  rejectionReason: string
) {
  await connectToDatabase();

  if (
    !mongoose.Types.ObjectId.isValid(loanId) ||
    !mongoose.Types.ObjectId.isValid(adminId)
  ) {
    throw new Error("Invalid Loan ID or Admin ID.");
  }

  const reason = rejectionReason.trim();

  if (reason.length < 3 || reason.length > 500) {
    throw new Error("Rejection reason must be 3 to 500 characters.");
  }

  // Atomic update: only pending loans can be rejected.
  const loan = await Loan.findOneAndUpdate(
    {
      _id: new Types.ObjectId(loanId),
      status: "pending",
      isActive: true,
    },
    {
      $set: {
        status: "rejected",
        rejectionReason: reason,
      },
      $unset: {
        approvedBy: 1,
        approvedAt: 1,
      },
    },
    {
      new: true,
      runValidators: true,
    }
  )
    .select("loanId member status rejectionReason")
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
    status: loan.status,
    rejectionReason: loan.rejectionReason,
  };
}
