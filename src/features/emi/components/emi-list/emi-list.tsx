
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Eye,
  IndianRupee,
  RefreshCw,
  Search,
} from "lucide-react";

import { getEMIs } from "../../viewmodels/emi.viewmodel";
import type {
  EMIListFilters,
  EMIResponse,
} from "../../types/emi.types";

interface EMIListProps {
  onView?: (emiId: string) => void;
  refreshKey?: number;
}

const statusOptions = [
  { label: "All EMI", value: "all" },
  { label: "Pending", value: "pending" },
  { label: "Paid", value: "paid" },
  { label: "Partial", value: "partial" },
  { label: "Overdue", value: "overdue" },
];

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) =>
  new Date(date).toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

function getMemberName(member: EMIResponse["member"]) {
  return typeof member === "object" && member !== null
    ? member.fullName
    : "N/A";
}

function getMemberId(member: EMIResponse["member"]) {
  return typeof member === "object" && member !== null
    ? member.memberId
    : "N/A";
}

function getLoanId(loan: EMIResponse["loan"]) {
  return typeof loan === "object" && loan !== null
    ? loan.loanId
    : "N/A";
}

function getStatusStyle(status: EMIResponse["status"]) {
  switch (status) {
    case "paid":
      return "bg-green-100 text-green-700";

    case "partial":
      return "bg-blue-100 text-blue-700";

    case "overdue":
      return "bg-red-100 text-red-700";

    default:
      return "bg-yellow-100 text-yellow-700";
  }
}

export default function EMIList({
  onView,
  refreshKey = 0,
}: EMIListProps) {
  const [emis, setEmis] = useState<EMIResponse[]>([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(10);
  const [totalRecords, setTotalRecords] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  const [status, setStatus] = useState("all");
  const [search, setSearch] = useState("");

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchEMIs = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const filters: EMIListFilters = {
        page,
        limit,
        ...(status !== "all"
          ? { status: status as EMIListFilters["status"] }
          : {}),
        ...(search.trim() ? { search: search.trim() } : {}),
      };

      const result = await getEMIs(filters);

      setEmis(result.emis);
      setTotalRecords(result.pagination.totalRecords);
      setTotalPages(result.pagination.totalPages);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load EMI records."
      );
    } finally {
      setLoading(false);
    }
  }, [page, limit, status, search]);

  useEffect(() => {
    void fetchEMIs();
  }, [fetchEMIs, refreshKey]);

  const handleStatusChange = (value: string) => {
    setStatus(value);
    setPage(1);
  };

  const handleSearchChange = (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    setSearch(event.target.value);
    setPage(1);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            EMI Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage installments, due dates and outstanding amounts.
          </p>
        </div>

        <button
          type="button"
          onClick={() => void fetchEMIs()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 bg-white px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Search and Filters */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative w-full lg:max-w-sm">
            <Search
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />

            <input
              type="search"
              value={search}
              onChange={handleSearchChange}
              placeholder="Search EMI ID..."
              className="w-full rounded-lg border border-gray-300 py-2.5 pl-10 pr-4 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />
          </div>

          <div className="flex flex-wrap gap-2">
            {statusOptions.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => handleStatusChange(option.value)}
                className={`rounded-lg px-3 py-2 text-sm font-medium transition ${
                  status === option.value
                    ? "bg-blue-600 text-white"
                    : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                }`}
              >
                {option.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <h3 className="font-semibold text-gray-800">
            EMI Records
          </h3>

          <span className="text-sm text-gray-500">
            Total: {totalRecords}
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[1050px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">EMI ID</th>
                <th className="px-4 py-3">Member</th>
                <th className="px-4 py-3">Loan ID</th>
                <th className="px-4 py-3">Installment</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">EMI Amount</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading EMI records...
                  </td>
                </tr>
              ) : emis.length === 0 ? (
                <tr>
                  <td
                    colSpan={10}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    <CalendarDays
                      size={30}
                      className="mx-auto mb-2 text-gray-400"
                    />
                    No EMI records found.
                  </td>
                </tr>
              ) : (
                emis.map((emi) => (
                  <tr
                    key={emi._id}
                    className="transition hover:bg-gray-50"
                  >
                    <td className="px-4 py-4 font-semibold text-blue-600">
                      {emi.emiId}
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800">
                        {getMemberName(emi.member)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {getMemberId(emi.member)}
                      </p>
                    </td>

                    <td className="px-4 py-4 font-medium text-gray-700">
                      {getLoanId(emi.loan)}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      #{emi.installmentNumber}
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {formatDate(emi.dueDate)}
                    </td>

                    <td className="px-4 py-4 font-semibold text-gray-800">
                      {formatCurrency(emi.emiAmount)}
                    </td>

                    <td className="px-4 py-4 text-green-700">
                      {formatCurrency(emi.paidAmount)}
                    </td>

                    <td className="px-4 py-4 font-medium text-gray-800">
                      <span className="inline-flex items-center gap-1">
                        <IndianRupee size={13} />
                        {emi.outstandingAmount.toLocaleString("en-IN")}
                      </span>
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          emi.status
                        )}`}
                      >
                        {emi.status}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onView?.(emi._id)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                      >
                        <Eye size={15} />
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
        <div className="flex flex-col gap-3 border-t border-gray-200 px-4 py-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {emis.length === 0 ? 0 : (page - 1) * limit + 1}
            {" - "}
            {Math.min(page * limit, totalRecords)} of {totalRecords}
          </p>

          <div className="flex items-center gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={16} />
              Previous
            </button>

            <span className="px-2 text-sm text-gray-600">
              {page} / {Math.max(1, totalPages)}
            </span>

            <button
              type="button"
              disabled={
                page >= totalPages || loading || totalPages === 0
              }
              onClick={() => setPage((current) => current + 1)}
              className="inline-flex items-center gap-1 rounded-lg border border-gray-300 px-3 py-2 text-sm text-gray-700 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
