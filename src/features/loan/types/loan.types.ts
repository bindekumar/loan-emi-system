
import { Types } from "mongoose";

import type {
  LoanStatus,
  InterestType,
} from "../models/Loan.model";

export type {
  LoanStatus,
  InterestType,
};

// Create Loan Application
export interface CreateLoanInput {
  memberId: string;
  principalAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  interestType: InterestType;
  purpose: string;
}

// Approve Loan
export interface ApproveLoanInput {
  loanId: string;
}

// Reject Loan
export interface RejectLoanInput {
  loanId: string;
  rejectionReason: string;
}

// Disburse Loan
export interface DisburseLoanInput {
  loanId: string;
  disbursementReference: string;
}

// Loan Response
export interface LoanResponse {
  _id: string;
  loanId: string;
  member: string;

  principalAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  interestType: InterestType;

  emiAmount: number;
  totalInterest: number;
  totalPayable: number;
  outstandingAmount: number;

  purpose: string;
  status: LoanStatus;

  // Approval Information
  approvedBy?: string;
  approvedAt?: Date;

  // Rejection Information
  rejectionReason?: string;

  // Disbursement Information
  disbursedBy?: string;
  disbursedAt?: Date;
  disbursementReference?: string;

  // Application Information
  appliedBy?: string;
  createdAt: Date;
  updatedAt?: Date;
}

// Loan Calculation Result
export interface LoanCalculationResult {
  emiAmount: number;
  totalInterest: number;
  totalPayable: number;
}

// Loan Eligibility Result
export interface LoanEligibilityResult {
  eligible: boolean;
  reason?: string;
}

// Loan List Response
export interface LoanListResponse {
  loans: LoanResponse[];
  pagination: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    limit: number;
  };
}

// Internal Database Reference
export interface LoanDatabaseReference {
  _id: Types.ObjectId;
}
