
import mongoose, { Types } from "mongoose";

import { connectToDatabase } from "@/src/infrastructure/database/connection";
import Loan from "../models/Loan.model";

import { generateEMISchedule } from "@/src/features/emi/services/emi-generation.service";

interface DisbursementResult {
  loan: {
    _id: string;
    loanId: string;
    memberId: string;
    principalAmount: number;
    emiAmount: number;
    totalInterest: number;
    totalPayable: number;
    outstandingAmount: number;
    status: string;
    disbursedAt: Date;
    disbursementReference: string;
  };
  emiCount: number;
}

export async function disburseLoan(
  loanId: string,
  adminId: string,
  disbursementReference: string
) {
  await connectToDatabase();

  if (
    !Types.ObjectId.isValid(loanId) ||
    !Types.ObjectId.isValid(adminId)
  ) {
    throw new Error("Invalid Loan ID or Admin ID.");
  }

  const reference = disbursementReference.trim();

  if (!reference || reference.length > 100) {
    throw new Error("Valid disbursement reference is required.");
  }

  const session = await mongoose.startSession();

  try {
    const result: DisbursementResult | undefined =
      await session.withTransaction(async () => {
        const disbursedAt = new Date();

        const loan = await Loan.findOneAndUpdate(
          {
            _id: new Types.ObjectId(loanId),
            status: "approved",
            isActive: true,
          },
          [
            {
              $set: {
                status: "disbursed",
                disbursedBy: new Types.ObjectId(adminId),
                disbursedAt,
                disbursementReference: {
                  $literal: reference,
                },
                outstandingAmount: "$totalPayable",
              },
            },
          ],
          {
            returnDocument: "after",
            updatePipeline: true,
            session,
          }
        )
          .select(
            [
              "loanId",
              "member",
              "principalAmount",
              "annualInterestRate",
              "durationMonths",
              "interestType",
              "emiAmount",
              "totalInterest",
              "totalPayable",
              "outstandingAmount",
              "status",
              "disbursedAt",
              "disbursementReference",
            ].join(" ")
          )
          .session(session)
          .lean();

        if (!loan) {
          throw new Error(
            "Loan not found, inactive, or not approved. It may already be disbursed."
          );
        }

        if (!loan.member) {
          throw new Error("Loan member information is missing.");
        }

        if (!loan.disbursedAt) {
          throw new Error("Loan disbursement date is missing.");
        }

        const generatedEMIs = await generateEMISchedule(
          {
            loanId: loan._id.toString(),
            memberId: loan.member.toString(),
            principalAmount: loan.principalAmount,
            annualInterestRate: loan.annualInterestRate,
            durationMonths: loan.durationMonths,
            interestType: loan.interestType,
            approvedEMIAmount: loan.emiAmount,
            totalPayable: loan.totalPayable,
            disbursedAt: loan.disbursedAt,
          },
          session
        );

        return {
          loan: {
            _id: loan._id.toString(),
            loanId: loan.loanId,
            memberId: loan.member.toString(),
            principalAmount: loan.principalAmount,
            emiAmount: loan.emiAmount,
            totalInterest: loan.totalInterest,
            totalPayable: loan.totalPayable,
            outstandingAmount: loan.outstandingAmount,
            status: loan.status,
            disbursedAt: loan.disbursedAt,
            disbursementReference:
              loan.disbursementReference ?? reference,
          },
          emiCount: generatedEMIs.length,
        };
      });

    if (!result) {
      throw new Error(
        "Loan disbursement and EMI generation failed."
      );
    }

    return {
      ...result.loan,
      emiCount: result.emiCount,
      message:
        "Loan disbursed and EMI schedule generated successfully.",
    };
  } finally {
    await session.endSession();
  }
}
