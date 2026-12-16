
import type {
  CreateLoanInput,
  LoanResponse,
} from "../types/loan.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data?: T;
  loan?: T;
  loans?: LoanResponse[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    limit: number;
  };
  errors?: Record<string, string[]>;
}

interface LoanListResult {
  loans: LoanResponse[];
  pagination?: {
    currentPage: number;
    totalPages: number;
    totalRecords: number;
    limit: number;
  };
}

// Common API Response Handler
async function parseResponse<T>(
  response: Response
): Promise<ApiResponse<T>> {
  let result: ApiResponse<T>;

  try {
    result = (await response.json()) as ApiResponse<T>;
  } catch {
    throw new Error("Invalid server response.");
  }

  if (!response.ok || !result.success) {
    throw new Error(result.message || "Something went wrong.");
  }

  return result;
}

// Get Loan List
export async function getLoans(
  page = 1,
  limit = 10,
  status?: string
): Promise<LoanListResult> {
  const params = new URLSearchParams({
    page: String(page),
    limit: String(limit),
  });

  if (status) {
    params.set("status", status);
  }

  const response = await fetch(
    `/api/admin/loans?${params.toString()}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await parseResponse<LoanListResult>(response);

  // GET API returns loans and pagination at root level.
  if (!result.loans) {
    throw new Error("Loan list not found.");
  }

  return {
    loans: result.loans,
    pagination: result.pagination,
  };
}

// Create Loan Application
export async function createLoan(
  input: CreateLoanInput
): Promise<LoanResponse> {
  const response = await fetch("/api/admin/loans", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    credentials: "include",
    body: JSON.stringify(input),
  });

  const result = await parseResponse<LoanResponse>(response);

  // POST API returns loan at root-level "loan" key.
  const createdLoan = result.loan ?? result.data;

  if (!createdLoan) {
    throw new Error(
      result.message || "Loan application could not be created."
    );
  }

  return createdLoan;
}

// Get Loan Details
export async function getLoanById(
  loanId: string
): Promise<LoanResponse> {
  const response = await fetch(
    `/api/admin/loans/${encodeURIComponent(loanId)}`,
    {
      method: "GET",
      credentials: "include",
      cache: "no-store",
    }
  );

  const result = await parseResponse<LoanResponse>(response);

  const loan = result.loan ?? result.data;

  if (!loan) {
    throw new Error("Loan details not found.");
  }

  return loan;
}

// Approve Loan
export async function approveLoan(
  loanId: string
): Promise<LoanResponse> {
  const response = await fetch(
    `/api/admin/loans/${encodeURIComponent(loanId)}/approval`,
    {
      method: "POST",
      credentials: "include",
    }
  );

  const result = await parseResponse<LoanResponse>(response);

  const loan = result.loan ?? result.data;

  if (!loan) {
    throw new Error("Loan approval failed.");
  }

  return loan;
}

// Reject Loan
export async function rejectLoan(
  loanId: string,
  rejectionReason: string
): Promise<LoanResponse> {
  const response = await fetch(
    `/api/admin/loans/${encodeURIComponent(loanId)}/approval`,
    {
      method: "PATCH",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ rejectionReason }),
    }
  );

  const result = await parseResponse<LoanResponse>(response);

  const loan = result.loan ?? result.data;

  if (!loan) {
    throw new Error("Loan rejection failed.");
  }

  return loan;
}

// Disburse Loan
export async function disburseLoan(
  loanId: string,
  disbursementReference: string
): Promise<LoanResponse> {
  const response = await fetch(
    `/api/admin/loans/${encodeURIComponent(loanId)}/disbursement`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      credentials: "include",
      body: JSON.stringify({ disbursementReference }),
    }
  );

  const result = await parseResponse<LoanResponse>(response);

  const loan = result.loan ?? result.data;

  if (!loan) {
    throw new Error("Loan disbursement failed.");
  }

  return loan;
}
