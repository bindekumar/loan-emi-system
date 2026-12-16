
import { io } from "next/cache";

import { connectToDatabase } from "@/src/infrastructure/database/connection";

import Member from "@/src/features/kyc/models/Member.model";
import Loan from "@/src/features/loan/models/Loan.model";
import EMI from "@/src/features/emi/models/EMI.model";
import Payment from "@/src/features/payment/models/Payment.model";

import type {
  DashboardData,
  DashboardActivity,
  MonthlyCollection,
} from "../models/dashboard.types";

const MONTHS = 6;

function getMonthLabel(year: number, month: number) {
  return new Date(year, month - 1, 1).toLocaleString("en-IN", {
    month: "short",
  });
}

export async function getDashboardData(): Promise<DashboardData> {
  await connectToDatabase();

  // Access current time only during request rendering.
  await io();

  const now = new Date();

  const startDate = new Date(
    now.getFullYear(),
    now.getMonth() - (MONTHS - 1),
    1
  );

  const [
    totalCustomers,
    activeLoans,
    emiSummary,
    paymentSummary,
    monthlyResults,
    recentPayments,
  ] = await Promise.all([
    Member.countDocuments({}),

    Loan.countDocuments({
      status: "disbursed",
      isActive: true,
    }),

    EMI.aggregate([
      {
        $group: {
          _id: null,
          total: { $sum: "$emiAmount" },
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          paymentStatus: "completed",
        },
      },
      {
        $group: {
          _id: null,
          total: { $sum: "$paidAmount" },
        },
      },
    ]),

    Payment.aggregate([
      {
        $match: {
          paymentStatus: "completed",
          paymentDate: {
            $gte: startDate,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            year: { $year: "$paymentDate" },
            month: { $month: "$paymentDate" },
          },
          collection: {
            $sum: "$paidAmount",
          },
        },
      },
      {
        $sort: {
          "_id.year": 1,
          "_id.month": 1,
        },
      },
    ]),

    Payment.find({
      paymentStatus: "completed",
    })
      .populate("member", "fullName memberId")
      .populate("loan", "loanId")
      .sort({ paymentDate: -1 })
      .limit(8)
      .lean(),
  ]);

  const monthlyMap = new Map<string, number>();

  for (const item of monthlyResults) {
    const key = `${item._id.year}-${item._id.month}`;
    monthlyMap.set(key, item.collection);
  }

  const monthlyCollections: MonthlyCollection[] = [];

  for (let index = MONTHS - 1; index >= 0; index--) {
    const date = new Date(
      now.getFullYear(),
      now.getMonth() - index,
      1
    );

    const year = date.getFullYear();
    const month = date.getMonth() + 1;
    const key = `${year}-${month}`;

    monthlyCollections.push({
      month: getMonthLabel(year, month),
      collection: monthlyMap.get(key) ?? 0,
    });
  }

  const recentActivities: DashboardActivity[] =
    recentPayments.map((payment) => {
      const member = payment.member as unknown as {
        fullName?: string;
        memberId?: string;
      } | null;

      const loan = payment.loan as unknown as {
        loanId?: string;
      } | null;

      return {
        id: String(payment._id),
        type: "payment",
        title: "Payment Received",
        description: [
          member?.fullName ?? member?.memberId ?? "Customer",
          loan?.loanId ? `Loan ${loan.loanId}` : "",
        ]
          .filter(Boolean)
          .join(" • "),
        amount: payment.paidAmount,
        date: payment.paymentDate,
      };
    });

  return {
    stats: {
      totalCustomers,
      activeLoans,
      totalEMI: emiSummary[0]?.total ?? 0,
      totalCollection: paymentSummary[0]?.total ?? 0,
    },
    monthlyCollections,
    recentActivities,
  };
}
