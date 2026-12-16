
import type {
  EMIListFilters,
  EMIResponse,
  EMIPagination,
  EMIOverdueSummary,
} from "../types/emi.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  emis?: T;
  emi?: T;
  pagination?: EMIPagination;
  totalOverdue?: number;
  totalOutstanding?: number;
}

interface EMIListResult {
  emis: EMIResponse[];
  pagination: EMIPagination;
}

async function parseResponse<T>(
  response: Response
): Promise<T> {
  const result = await response.json();

  if (!response.ok || !result.success) {
    throw new Error(
      result.message || "Something went wrong."
    );
  }

  return result as T;
}

function buildQuery(filters: EMIListFilters = {}) {
  const params = new URLSearchParams();

  if (filters.page) {
    params.set("page", String(filters.page));
  }

  if (filters.limit) {
    params.set("limit", String(filters.limit));
  }

  if (filters.status) {
    params.set("status", filters.status);
  }

  if (filters.search?.trim()) {
    params.set("search", filters.search.trim());
  }

  return params.toString();
}

/**
 * Get paginated EMI list.
 */
export async function getEMIs(
  filters: EMIListFilters = {}
): Promise<EMIListResult> {
  const query = buildQuery(filters);

  const response = await fetch(
    `/api/admin/emi${query ? `?${query}` : ""}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await parseResponse<
    ApiResponse<EMIResponse[]>
  >(response);

  return {
    emis: result.emis ?? [],
    pagination: result.pagination ?? {
      currentPage: filters.page ?? 1,
      limit: filters.limit ?? 10,
      totalRecords: 0,
      totalPages: 0,
    },
  };
}

/**
 * Get one EMI by database ID.
 */
export async function getEMIById(
  id: string
): Promise<EMIResponse> {
  const response = await fetch(
    `/api/admin/emi/${encodeURIComponent(id)}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await parseResponse<
    ApiResponse<EMIResponse>
  >(response);

  if (!result.emi) {
    throw new Error("EMI record not found.");
  }

  return result.emi;
}

/**
 * Get complete EMI schedule for a loan.
 */
export async function getEMIsByLoanId(
  loanId: string
): Promise<EMIResponse[]> {
  const response = await fetch(
    `/api/admin/emi?loanId=${encodeURIComponent(loanId)}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await parseResponse<
    ApiResponse<EMIResponse[]>
  >(response);

  return result.emis ?? [];
}

/**
 * Get EMI history for a member.
 */
export async function getEMIsByMemberId(
  memberId: string
): Promise<EMIResponse[]> {
  const response = await fetch(
    `/api/admin/emi?memberId=${encodeURIComponent(memberId)}`,
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await parseResponse<
    ApiResponse<EMIResponse[]>
  >(response);

  return result.emis ?? [];
}

/**
 * Get overdue EMI summary.
 */
export async function getOverdueEMISummary(): Promise<EMIOverdueSummary> {
  const response = await fetch(
    "/api/admin/emi?summary=overdue",
    {
      method: "GET",
      cache: "no-store",
      credentials: "include",
    }
  );

  const result = await parseResponse<
    ApiResponse<EMIResponse[]>
  >(response);

  return {
    totalOverdue: result.totalOverdue ?? 0,
    totalOutstanding: result.totalOutstanding ?? 0,
    emis: result.emis ?? [],
  };
}
