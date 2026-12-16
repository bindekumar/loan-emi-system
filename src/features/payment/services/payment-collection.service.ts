
import mongoose, { Types } from "mongoose";

import Payment from "../models/Payment.model";
import { generatePaymentId } from "./payment-id.service";

import EMI from "@/src/features/emi/models/EMI.model";
import Loan from "@/src/features/loan/models/Loan.model";

export interface CollectPaymentInput {
  emiId: string;
  amount: number;
  paymentMethod: "cash" | "upi" | "bank_transfer" | "cheque";
  collectedBy: string;
  transactionReference?: string;
  paymentDate?: Date;
  notes?: string;
}

export async function collectPayment(input: CollectPaymentInput) {
  if (!Types.ObjectId.isValid(input.emiId)) {
    throw new Error("Invalid EMI ID.");
  }

  if (!Types.ObjectId.isValid(input.collectedBy)) {
    throw new Error("Invalid collector ID.");
  }

  if (!Number.isFinite(input.amount) || input.amount <= 0) {
    throw new Error("Payment amount must be greater than zero.");
  }

  const amount = Math.round(input.amount * 100) / 100;
  const paymentId = await generatePaymentId();

  const session = await mongoose.startSession();

  try {
    let result: unknown = null;

    await session.withTransaction(async () => {
      const emi = await EMI.findById(input.emiId).session(session);

      if (!emi) {
        throw new Error("EMI record not found.");
      }

      if (emi.status === "paid" || emi.outstandingAmount <= 0) {
        throw new Error("This EMI is already fully paid.");
      }

      const currentOutstanding = Math.round(
        emi.outstandingAmount * 100
      ) / 100;

      if (amount > currentOutstanding) {
        throw new Error(
          `Payment amount cannot exceed outstanding amount of ₹${currentOutstanding}.`
        );
      }

      const newPaidAmount =
        Math.round((emi.paidAmount + amount) * 100) / 100;

      const newOutstandingAmount =
        Math.round((currentOutstanding - amount) * 100) / 100;

      const isFullyPaid = newOutstandingAmount === 0;

      const updatedEMI = await EMI.findOneAndUpdate(
        {
          _id: emi._id,
          outstandingAmount: emi.outstandingAmount,
          paidAmount: emi.paidAmount,
          status: { $ne: "paid" },
        },
        {
          $inc: {
            paidAmount: amount,
            outstandingAmount: -amount,
          },
          $set: {
            status: isFullyPaid ? "paid" : "partial",
            ...(isFullyPaid ? { paidAt: input.paymentDate ?? new Date() } : {}),
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!updatedEMI) {
        throw new Error(
          "EMI payment update failed. Please retry."
        );
      }

      const loan = await Loan.findById(emi.loan).session(session);

      if (!loan) {
        throw new Error("Related loan not found.");
      }

      const updatedLoan = await Loan.findOneAndUpdate(
        {
          _id: loan._id,
          outstandingAmount: { $gte: amount },
        },
        {
          $inc: {
            outstandingAmount: -amount,
          },
        },
        {
          new: true,
          session,
          runValidators: true,
        }
      );

      if (!updatedLoan) {
        throw new Error(
          "Loan outstanding amount could not be updated."
        );
      }

      const payment = await Payment.create(
        [
          {
            paymentId,
            emi: emi._id,
            loan: emi.loan,
            member: emi.member,

            paymentType: isFullyPaid ? "full" : "partial",
            paymentMethod: input.paymentMethod,
            paymentStatus: "completed",

            emiAmount: emi.emiAmount,
            paidAmount: amount,
            remainingAmount: newOutstandingAmount,

            transactionReference: input.transactionReference?.trim() || undefined,
            paymentDate: input.paymentDate ?? new Date(),
            collectedBy: new Types.ObjectId(input.collectedBy),

            receiptNumber: paymentId,
            notes: input.notes?.trim() || undefined,
          },
        ],
        { session }
      );

      result = {
        payment: payment[0],
        emi: updatedEMI,
        loan: updatedLoan,
      };
    });

    if (!result) {
      throw new Error("Payment could not be completed.");
    }

    return result;
  } finally {
    await session.endSession();
  }
}
