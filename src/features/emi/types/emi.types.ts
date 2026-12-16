
import type { EMIStatus } from "../models/EMI.model";

export interface CreateEMIInput {
  loanId: string;
  memberId: string;
  installmentNumber: number;
  dueDate: Date;
  principalAmount: number;
  interestAmount: number;
  emiAmount: number;
}

export interface EMIResponse {
  _id: string;
  emiId: string;

  loan:
    | string
    | {
        _id: string;
        loanId: string;
        principalAmount?: number;
        status?: string;
      };

  member:
    | string
    | {
        _id: string;
        memberId: string;
        fullName: string;
        mobile?: string;
      };

  installmentNumber: number;
  dueDate: string;

  principalAmount: number;
  interestAmount: number;
  emiAmount: number;

  paidAmount: number;
  outstandingAmount: number;

  status: EMIStatus;

  paidAt?: string | null;

  createdAt: string;
  updatedAt: string;
}

export interface EMIPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface EMIListResponse {
  success: boolean;
  message?: string;
  emis: EMIResponse[];
  pagination: EMIPagination;
}

export interface EMIDetailsResponse {
  success: boolean;
  message?: string;
  emi: EMIResponse;
}

export interface EMIListFilters {
  page?: number;
  limit?: number;
  status?: EMIStatus;
  search?: string;
}

export interface EMIScheduleResponse {
  success: boolean;
  message?: string;
  emis: EMIResponse[];
}

export interface EMIOverdueSummary {
  totalOverdue: number;
  totalOutstanding: number;
  emis: EMIResponse[];
}
