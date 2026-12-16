
import mongoose, { Types } from "mongoose";

import EMI from "../models/EMI.model";
import EMICounter from "../models/EMICounter.model";
import { calculateEMISchedule } from "./emi-calculation.service";

interface GenerateEMIScheduleInput {
  loanId: string;
  memberId: string;
  principalAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  interestType: "reducing" | "flat";
  approvedEMIAmount: number;
  totalPayable: number;
  disbursedAt: Date;
}

interface GeneratedEMI {
  emiId: string;
  installmentNumber: number;
  dueDate: Date;
  principalAmount: number;
  interestAmount: number;
  emiAmount: number;
  outstandingAmount: number;
  status: "pending";
}

function calculateDueDate(
  disbursementDate: Date,
  installmentNumber: number
): Date {
  const dueDate = new Date(disbursementDate);
  const originalDay = dueDate.getDate();

  dueDate.setDate(1);
  dueDate.setMonth(
    dueDate.getMonth() + installmentNumber
  );

  const lastDayOfMonth = new Date(
    dueDate.getFullYear(),
    dueDate.getMonth() + 1,
    0
  ).getDate();

  dueDate.setDate(Math.min(originalDay, lastDayOfMonth));

  return dueDate;
}

async function createScheduleInSession(
  input: GenerateEMIScheduleInput,
  session: mongoose.ClientSession
): Promise<GeneratedEMI[]> {
  const loanObjectId = new Types.ObjectId(input.loanId);
  const memberObjectId = new Types.ObjectId(input.memberId);

  const existingEMIs = await EMI.find({
    loan: loanObjectId,
  })
    .session(session)
    .lean();

  if (existingEMIs.length > 0) {
    if (existingEMIs.length !== input.durationMonths) {
      throw new Error(
        "An incomplete EMI schedule already exists for this loan. Manual reconciliation is required."
      );
    }

    return existingEMIs
      .sort(
        (a, b) =>
          a.installmentNumber - b.installmentNumber
      )
      .map((emi) => ({
        emiId: emi.emiId,
        installmentNumber: emi.installmentNumber,
        dueDate: emi.dueDate,
        principalAmount: emi.principalAmount,
        interestAmount: emi.interestAmount,
        emiAmount: emi.emiAmount,
        outstandingAmount: emi.outstandingAmount,
        status: "pending" as const,
      }));
  }

  const schedule = calculateEMISchedule(
    input.principalAmount,
    input.annualInterestRate,
    input.durationMonths,
    input.interestType,
    input.approvedEMIAmount
  );

  if (
    Math.abs(schedule.totalPayable - input.totalPayable) > 0.02
  ) {
    throw new Error(
      "Generated EMI schedule does not match the approved loan total payable."
    );
  }

  const counter = await EMICounter.findOneAndUpdate(
    { name: "emi" },
    { $inc: { sequence: input.durationMonths } },
    {
      upsert: true,
      returnDocument: "after",
      session,
      setDefaultsOnInsert: true,
    }
  );

  if (!counter) {
    throw new Error("Unable to generate EMI IDs.");
  }

  const firstSequence =
    counter.sequence - input.durationMonths + 1;

  const records = schedule.installments.map(
    (installment, index) => {
      const sequence = firstSequence + index;

      return {
        emiId: `EMI-${String(sequence).padStart(6, "0")}`,
        loan: loanObjectId,
        member: memberObjectId,
        installmentNumber: installment.installmentNumber,
        dueDate: calculateDueDate(
          input.disbursedAt,
          installment.installmentNumber
        ),
        principalAmount: installment.principalAmount,
        interestAmount: installment.interestAmount,
        emiAmount: installment.emiAmount,
        paidAmount: 0,
        outstandingAmount: installment.emiAmount,
        status: "pending" as const,
      };
    }
  );

  await EMI.insertMany(records, {
    session,
    ordered: true,
  });

  return records.map((record) => ({
    emiId: record.emiId,
    installmentNumber: record.installmentNumber,
    dueDate: record.dueDate,
    principalAmount: record.principalAmount,
    interestAmount: record.interestAmount,
    emiAmount: record.emiAmount,
    outstandingAmount: record.outstandingAmount,
    status: "pending" as const,
  }));
}

export async function generateEMISchedule(
  input: GenerateEMIScheduleInput,
  existingSession?: mongoose.ClientSession
): Promise<GeneratedEMI[]> {
  if (!Types.ObjectId.isValid(input.loanId)) {
    throw new Error("Invalid loan ID.");
  }

  if (!Types.ObjectId.isValid(input.memberId)) {
    throw new Error("Invalid member ID.");
  }

  if (
    !Number.isInteger(input.durationMonths) ||
    input.durationMonths < 1 ||
    input.durationMonths > 120
  ) {
    throw new Error("Invalid loan duration.");
  }

  if (
    !Number.isFinite(input.totalPayable) ||
    input.totalPayable <= 0
  ) {
    throw new Error("Invalid total payable amount.");
  }

  if (
    !(input.disbursedAt instanceof Date) ||
    Number.isNaN(input.disbursedAt.getTime())
  ) {
    throw new Error("Invalid disbursement date.");
  }

  // Reuse the caller's transaction when supplied.
  if (existingSession) {
    return createScheduleInSession(input, existingSession);
  }

  // Otherwise, create an independent transaction.
  const session = await mongoose.startSession();

  try {
    let generatedRecords: GeneratedEMI[] = [];

    await session.withTransaction(async () => {
      generatedRecords = await createScheduleInSession(
        input,
        session
      );
    });

    return generatedRecords;
  } finally {
    await session.endSession();
  }
}
