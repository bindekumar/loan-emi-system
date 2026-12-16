
import { Types } from "mongoose";

import EMI from "../models/EMI.model";
import type { EMIStatus } from "../models/EMI.model";

import Member from "@/src/features/kyc/models/Member.model";

interface GetEMIsInput {
  page?: number;
  limit?: number;
  status?: EMIStatus;
  search?: string;
}

function escapeRegex(value: string) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

export async function getEMIs(input: GetEMIsInput = {}) {
  const page = Math.max(1, input.page ?? 1);
  const limit = Math.min(100, Math.max(1, input.limit ?? 10));

  const filter: Record<string, unknown> = {};

  if (input.status) {
    filter.status = input.status;
  }

  if (input.search?.trim()) {
    const search = escapeRegex(input.search.trim());
    const searchRegex = new RegExp(search, "i");

    // Search matching members by Member ID, Name or Mobile
    const matchingMembers = await Member.find({
      $or: [
        { memberId: searchRegex },
        { fullName: searchRegex },
        { mobile: searchRegex },
      ],
    })
      .select("_id")
      .lean();

    const matchingMemberIds = matchingMembers.map(
      (member) => member._id
    );

    // Search EMI ID or matching Member records
    const searchConditions: Record<string, unknown>[] = [
      { emiId: searchRegex },
    ];

    if (matchingMemberIds.length > 0) {
      searchConditions.push({
        member: { $in: matchingMemberIds },
      });
    }

    filter.$or = searchConditions;
  }

  const [emis, totalRecords] = await Promise.all([
    EMI.find(filter)
      .populate("member", "memberId fullName mobile")
      .populate("loan", "loanId principalAmount status")
      .sort({ dueDate: 1, installmentNumber: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean(),

    EMI.countDocuments(filter),
  ]);

  return {
    emis,
    pagination: {
      currentPage: page,
      limit,
      totalRecords,
      totalPages: Math.ceil(totalRecords / limit),
    },
  };
}

export async function getEMIById(emiId: string) {
  if (!Types.ObjectId.isValid(emiId)) {
    throw new Error("Invalid EMI ID.");
  }

  const emi = await EMI.findById(emiId)
    .populate("member", "memberId fullName mobile")
    .populate(
      "loan",
      "loanId principalAmount annualInterestRate durationMonths interestType emiAmount totalPayable status"
    )
    .lean();

  if (!emi) {
    throw new Error("EMI record not found.");
  }

  return emi;
}

export async function getEMIsByLoanId(loanId: string) {
  if (!Types.ObjectId.isValid(loanId)) {
    throw new Error("Invalid loan ID.");
  }

  const emis = await EMI.find({
    loan: new Types.ObjectId(loanId),
  })
    .sort({ installmentNumber: 1 })
    .lean();

  return emis;
}

export async function getEMIsByMemberId(memberId: string) {
  if (!Types.ObjectId.isValid(memberId)) {
    throw new Error("Invalid member ID.");
  }

  const emis = await EMI.find({
    member: new Types.ObjectId(memberId),
  })
    .populate("member", "memberId fullName mobile")
    .populate("loan", "loanId principalAmount status")
    .sort({ dueDate: 1, installmentNumber: 1 })
    .lean();

  return emis;
}
