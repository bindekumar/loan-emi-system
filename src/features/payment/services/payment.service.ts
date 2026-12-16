
import { Types } from "mongoose";

import Payment from "../models/Payment.model";

export interface GetPaymentsInput {
  page?: number;
  limit?: number;
  search?: string;
  paymentMethod?: "cash" | "upi" | "bank_transfer" | "cheque";
  paymentStatus?: "completed" | "reversed";
  memberId?: string;
  loanId?: string;
  emiId?: string;
  fromDate?: string;
  toDate?: string;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getPayments(input: GetPaymentsInput = {}) {
  const page = Math.max(1, input.page ?? 1);
  const limit = Math.min(100, Math.max(1, input.limit ?? 10));

  const filter: any = {};

  if (input.paymentMethod) {
    filter.paymentMethod = input.paymentMethod;
  }

  if (input.paymentStatus) {
    filter.paymentStatus = input.paymentStatus;
  }

  if (input.memberId) {
    if (!Types.ObjectId.isValid(input.memberId)) {
      throw new Error("Invalid member ID.");
    }

    filter.member = new Types.ObjectId(input.memberId);
  }

  if (input.loanId) {
    if (!Types.ObjectId.isValid(input.loanId)) {
      throw new Error("Invalid loan ID.");
    }

    filter.loan = new Types.ObjectId(input.loanId);
  }

  if (input.emiId) {
    if (!Types.ObjectId.isValid(input.emiId)) {
      throw new Error("Invalid EMI ID.");
    }

    filter.emi = new Types.ObjectId(input.emiId);
  }

  if (input.fromDate || input.toDate) {
    const dateFilter: { $gte?: Date; $lte?: Date } = {};

    if (input.fromDate) {
      const from = new Date(input.fromDate);

      if (Number.isNaN(from.getTime())) {
        throw new Error("Invalid from date.");
      }

      dateFilter.$gte = from;
    }

    if (input.toDate) {
      const to = new Date(input.toDate);

      if (Number.isNaN(to.getTime())) {
        throw new Error("Invalid to date.");
      }

      to.setHours(23, 59, 59, 999);
      dateFilter.$lte = to;
    }

    if (
      dateFilter.$gte &&
      dateFilter.$lte &&
      dateFilter.$gte > dateFilter.$lte
    ) {
      throw new Error("From date cannot be greater than to date.");
    }

    filter.paymentDate = dateFilter;
  }

  if (input.search?.trim()) {
    const regex = new RegExp(
      escapeRegex(input.search.trim()),
      "i"
    );

    filter.$or = [
      { paymentId: regex },
      { receiptNumber: regex },
      { transactionReference: regex },
    ];
  }

  const skip = (page - 1) * limit;

  const [payments, totalRecords] = await Promise.all([
    Payment.find(filter)
      .populate("member", "memberId fullName mobile")
      .populate("loan", "loanId principalAmount")
      .populate("emi", "emiId installmentNumber dueDate emiAmount")
      .populate("collectedBy", "name email")
      .sort({ paymentDate: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),

    Payment.countDocuments(filter),
  ]);

  return {
    payments,
    pagination: {
      currentPage: page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
}

export async function getPaymentById(paymentId: string) {
  if (!Types.ObjectId.isValid(paymentId)) {
    throw new Error("Invalid payment ID.");
  }

  const payment = await Payment.findById(paymentId)
    .populate("member", "memberId fullName mobile")
    .populate("loan", "loanId principalAmount status")
    .populate(
      "emi",
      "emiId installmentNumber dueDate emiAmount paidAmount outstandingAmount status"
    )
    .populate("collectedBy", "name email")
    .populate("reversedBy", "name email")
    .lean();

  if (!payment) {
    throw new Error("Payment not found.");
  }

  return payment;
}

export async function getPaymentsByMemberId(
  memberId: string,
  page = 1,
  limit = 10
) {
  if (!Types.ObjectId.isValid(memberId)) {
    throw new Error("Invalid member ID.");
  }

  return getPayments({
    memberId,
    page,
    limit,
  });
}

export async function getPaymentsByLoanId(
  loanId: string,
  page = 1,
  limit = 10
) {
  if (!Types.ObjectId.isValid(loanId)) {
    throw new Error("Invalid loan ID.");
  }

  return getPayments({
    loanId,
    page,
    limit,
  });
}

export async function getPaymentsByEMIId(
  emiId: string,
  page = 1,
  limit = 10
) {
  if (!Types.ObjectId.isValid(emiId)) {
    throw new Error("Invalid EMI ID.");
  }

  return getPayments({
    emiId,
    page,
    limit,
  });
}
