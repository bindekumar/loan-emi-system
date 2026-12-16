
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Search,
  ChevronLeft,
  ChevronRight,
  Eye,
  AlertCircle,
} from "lucide-react";

import { getLoans } from "../../viewmodels/loan.viewmodel";
import type { LoanResponse } from "../../types/loan.types";

type LoanStatus =
  | "all"
  | "pending"
  | "approved"
  | "rejected"
  | "disbursed"
  | "closed";

interface LoanMember {
  _id: string;
  memberId: string;
  fullName: string;
  mobile?: string;
}

interface LoanListProps {
  onView?: (loanId: string) => void;
  refreshKey?: number;
}

interface Pagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700",
  approved: "bg-blue-50 text-blue-700",
  rejected: "bg-red-50 text-red-700",
  disbursed: "bg-green-50 text-green-700",
  closed: "bg-slate-100 text-slate-700",
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

function getMemberName(member: unknown): string {
  if (
    typeof member === "object" &&
    member !== null &&
    "fullName" in member &&
    typeof member.fullName === "string"
  ) {
    return member.fullName;
  }

  return "N/A";
}

function getMemberIdentifier(member: unknown): string {
  if (
    typeof member === "object" &&
    member !== null &&
    "memberId" in member &&
    typeof member.memberId === "string"
  ) {
    return member.memberId;
  }

  return "";
}

function getMemberMobile(member: unknown): string {
  if (
    typeof member === "object" &&
    member !== null &&
    "mobile" in member &&
    typeof member.mobile === "string"
  ) {
    return member.mobile;
  }

  return "";
}

export default function LoanList({
  onView,
  refreshKey = 0,
}: LoanListProps) {
  const [loans, setLoans] = useState<LoanResponse[]>([]);
  const [status, setStatus] = useState<LoanStatus>("all");
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);

  const [pagination, setPagination] = useState<Pagination>({
    page: 1,
    limit: 10,
    total: 0,
    totalPages: 0,
  });

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch loan applications
  const fetchLoans = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const result = await getLoans(
        page,
        10,
        status === "all" ? undefined : status
      );

      setLoans(result.loans);

      // Convert API pagination into component pagination format.
      setPagination({
        page: result.pagination?.currentPage ?? page,
        limit: result.pagination?.limit ?? 10,
        total: result.pagination?.totalRecords ?? result.loans.length,
        totalPages: result.pagination?.totalPages ?? 1,
      });
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load loan applications."
      );
    } finally {
      setLoading(false);
    }
  }, [page, status]);

  useEffect(() => {
    void fetchLoans();
  }, [fetchLoans, refreshKey]);

  // Search by Loan ID, Member ID and Member Name.
  const filteredLoans = loans.filter((loan) => {
    const searchText = search.trim().toLowerCase();

    if (!searchText) return true;

    const memberName = getMemberName(loan.member);
    const memberIdentifier = getMemberIdentifier(loan.member);
    const memberMobile = getMemberMobile(loan.member);

    return (
      loan.loanId?.toLowerCase().includes(searchText) ||
      memberIdentifier.toLowerCase().includes(searchText) ||
      memberName.toLowerCase().includes(searchText) ||
      memberMobile.includes(searchText)
    );
  });

  // Change status filter.
  const changeStatus = (value: LoanStatus) => {
    setStatus(value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Loan Applications
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Manage and monitor member loan applications.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchLoans()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            className={`h-4 w-4 ${
              loading ? "animate-spin" : ""
            }`}
          />
          Refresh
        </button>
      </div>

      {/* Search and Filter */}
      <div className="flex flex-col gap-3 lg:flex-row">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />

          <input
            type="search"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Loan ID, Member Name, Member ID or Mobile..."
            className="w-full rounded-xl border border-slate-200 py-3 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={status}
          onChange={(event) =>
            changeStatus(event.target.value as LoanStatus)
          }
          className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-blue-500"
        >
          <option value="all">All Applications</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
          <option value="disbursed">Disbursed</option>
          <option value="closed">Closed</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          {error}
        </div>
      )}

      {/* Loan Table */}
      <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[950px] text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase text-slate-500">
              <tr>
                <th className="px-5 py-4 font-semibold">
                  Loan ID
                </th>

                <th className="px-5 py-4 font-semibold">
                  Member Details
                </th>

                <th className="px-5 py-4 font-semibold">
                  Amount
                </th>

                <th className="px-5 py-4 font-semibold">
                  EMI
                </th>

                <th className="px-5 py-4 font-semibold">
                  Duration
                </th>

                <th className="px-5 py-4 font-semibold">
                  Status
                </th>

                <th className="px-5 py-4 text-right font-semibold">
                  Action
                </th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center"
                  >
                    <RefreshCw className="mx-auto h-6 w-6 animate-spin text-blue-600" />

                    <p className="mt-2 text-sm text-slate-500">
                      Loading loan applications...
                    </p>
                  </td>
                </tr>
              ) : filteredLoans.length === 0 ? (
                <tr>
                  <td
                    colSpan={7}
                    className="px-5 py-12 text-center text-slate-500"
                  >
                    No loan applications found.
                  </td>
                </tr>
              ) : (
                filteredLoans.map((loan) => (
                  <tr
                    key={loan._id}
                    className="transition hover:bg-slate-50"
                  >
                    {/* Loan ID */}
                    <td className="px-5 py-4 font-semibold text-slate-800">
                      {loan.loanId}
                    </td>

                    {/* Member Details */}
                    <td className="px-5 py-4">
                      <div className="flex flex-col gap-1">
                        <span className="font-semibold text-slate-800">
                          {getMemberName(loan.member)}
                        </span>

                        <span className="text-xs text-slate-500">
                          ID:{" "}
                          {getMemberIdentifier(loan.member) || "N/A"}
                        </span>

                        {getMemberMobile(loan.member) && (
                          <span className="text-xs text-slate-500">
                            Mobile: {getMemberMobile(loan.member)}
                          </span>
                        )}
                      </div>
                    </td>

                    {/* Principal Amount */}
                    <td className="px-5 py-4 font-medium text-slate-800">
                      {formatCurrency(loan.principalAmount)}
                    </td>

                    {/* EMI Amount */}
                    <td className="px-5 py-4 text-slate-600">
                      {formatCurrency(loan.emiAmount)}
                    </td>

                    {/* Duration */}
                    <td className="px-5 py-4 text-slate-600">
                      {loan.durationMonths} Months
                    </td>

                    {/* Status */}
                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${
                          statusStyles[loan.status] ??
                          "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {loan.status}
                      </span>
                    </td>

                    {/* Action */}
                    <td className="px-5 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onView?.(loan._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-2 text-xs font-medium text-slate-700 hover:border-blue-200 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye className="h-3.5 w-3.5" />
                        View
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex flex-col gap-3 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-slate-500">
            Total applications: {pagination.total}
          </p>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() =>
                setPage((current) => Math.max(1, current - 1))
              }
              disabled={page <= 1 || loading}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Previous page"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <span className="text-xs text-slate-600">
              Page {page} of {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              onClick={() =>
                setPage((current) =>
                  Math.min(
                    pagination.totalPages,
                    current + 1
                  )
                )
              }
              disabled={
                loading ||
                page >= pagination.totalPages ||
                pagination.totalPages === 0
              }
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              aria-label="Next page"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
