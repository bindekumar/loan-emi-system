
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  Search,
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  IndianRupee,
  Loader2,
} from "lucide-react";

interface PaymentListProps {
  onView?: (paymentId: string) => void;
  refreshKey?: number;
}

interface PaymentPerson {
  _id: string;
  memberId?: string;
  fullName?: string;
  mobile?: string;
  name?: string;
  email?: string;
}

interface PaymentLoan {
  _id: string;
  loanId?: string;
  principalAmount?: number;
}

interface PaymentEMI {
  _id: string;
  emiId?: string;
  installmentNumber?: number;
  dueDate?: string;
  emiAmount?: number;
}

interface PaymentItem {
  _id: string;
  paymentId: string;
  receiptNumber: string;
  member: PaymentPerson | string;
  loan: PaymentLoan | string;
  emi: PaymentEMI | string;
  paymentType: "full" | "partial";
  paymentMethod: string;
  paymentStatus: "completed" | "reversed";
  emiAmount: number;
  paidAmount: number;
  remainingAmount: number;
  paymentDate: string;
  collectedBy: PaymentPerson | string;
}

interface Pagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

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

const getPaymentMethod = (method: string) => {
  const methods: Record<string, string> = {
    cash: "Cash",
    upi: "UPI",
    bank_transfer: "Bank Transfer",
    cheque: "Cheque",
  };

  return methods[method] ?? method;
};

export default function PaymentList({
  onView,
  refreshKey = 0,
}: PaymentListProps) {
  const [payments, setPayments] = useState<PaymentItem[]>([]);
  const [pagination, setPagination] = useState<Pagination>({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
  });

  const [search, setSearch] = useState("");
  const [paymentStatus, setPaymentStatus] = useState("");
  const [paymentMethod, setPaymentMethod] = useState("");
  const [page, setPage] = useState(1);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchPayments = useCallback(async () => {
    try {
      setLoading(true);
      setError("");

      const params = new URLSearchParams({
        page: String(page),
        limit: "10",
      });

      if (search.trim()) {
        params.set("search", search.trim());
      }

      if (paymentStatus) {
        params.set("paymentStatus", paymentStatus);
      }

      if (paymentMethod) {
        params.set("paymentMethod", paymentMethod);
      }

      const response = await fetch(
        `/api/admin/payments?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Failed to load payments."
        );
      }

      setPayments(result.payments ?? []);
      setPagination(
        result.pagination ?? {
          currentPage: 1,
          limit: 10,
          totalRecords: 0,
          totalPages: 0,
        }
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [page, search, paymentStatus, paymentMethod]);

  useEffect(() => {
    void fetchPayments();
  }, [fetchPayments, refreshKey]);

  useEffect(() => {
    setPage(1);
  }, [search, paymentStatus, paymentMethod]);

  const getMemberName = (member: PaymentPerson | string) => {
    return typeof member === "object"
      ? member.fullName || member.memberId || "N/A"
      : member;
  };

  const getMemberId = (member: PaymentPerson | string) => {
    return typeof member === "object"
      ? member.memberId || member._id
      : member;
  };

  const getLoanId = (loan: PaymentLoan | string) => {
    return typeof loan === "object"
      ? loan.loanId || loan._id
      : loan;
  };

  const getEMIId = (emi: PaymentEMI | string) => {
    return typeof emi === "object"
      ? emi.emiId || emi._id
      : emi;
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            Payment Collection
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Manage and track all collected payments.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchPayments}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-200 bg-white px-4 py-2.5 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">
            Total Payment Records
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {pagination.totalRecords}
          </p>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <p className="text-sm text-gray-500">
            Current Page Records
          </p>
          <p className="mt-2 text-2xl font-bold text-gray-900">
            {payments.length}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-xl border border-gray-200 bg-white p-4 lg:flex-row">
        <div className="relative flex-1">
          <Search
            size={18}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
          />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search Payment ID, Receipt or Reference..."
            className="w-full rounded-lg border border-gray-200 py-2.5 pl-10 pr-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={paymentStatus}
          onChange={(event) => setPaymentStatus(event.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Status</option>
          <option value="completed">Completed</option>
          <option value="reversed">Reversed</option>
        </select>

        <select
          value={paymentMethod}
          onChange={(event) => setPaymentMethod(event.target.value)}
          className="rounded-lg border border-gray-200 px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="">All Methods</option>
          <option value="cash">Cash</option>
          <option value="upi">UPI</option>
          <option value="bank_transfer">Bank Transfer</option>
          <option value="cheque">Cheque</option>
        </select>
      </div>

      {/* Error */}
      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      {/* Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[1100px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-4">Payment ID</th>
                <th className="px-4 py-4">Member</th>
                <th className="px-4 py-4">Loan / EMI</th>
                <th className="px-4 py-4">Amount</th>
                <th className="px-4 py-4">Method</th>
                <th className="px-4 py-4">Date</th>
                <th className="px-4 py-4">Status</th>
                <th className="px-4 py-4 text-right">Action</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <Loader2
                      className="mx-auto animate-spin text-blue-600"
                      size={28}
                    />
                    <p className="mt-2 text-gray-500">
                      Loading payments...
                    </p>
                  </td>
                </tr>
              ) : payments.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-4 py-12 text-center">
                    <IndianRupee
                      size={32}
                      className="mx-auto text-gray-300"
                    />
                    <p className="mt-2 font-medium text-gray-700">
                      No payments found
                    </p>
                    <p className="mt-1 text-xs text-gray-500">
                      Payment records will appear here.
                    </p>
                  </td>
                </tr>
              ) : (
                payments.map((payment) => (
                  <tr
                    key={payment._id}
                    className="hover:bg-gray-50"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-900">
                        {payment.paymentId}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Receipt: {payment.receiptNumber}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800">
                        {getMemberName(payment.member)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {getMemberId(payment.member)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-medium text-gray-800">
                        {getLoanId(payment.loan)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        {getEMIId(payment.emi)}
                      </p>
                    </td>

                    <td className="px-4 py-4">
                      <p className="font-semibold text-gray-900">
                        {formatCurrency(payment.paidAmount)}
                      </p>
                      <p className="mt-1 text-xs text-gray-500">
                        Remaining: {formatCurrency(payment.remainingAmount)}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {getPaymentMethod(payment.paymentMethod)}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {formatDate(payment.paymentDate)}
                    </td>

                    <td className="px-4 py-4">
                      <span
                        className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                          payment.paymentStatus === "completed"
                            ? "bg-green-100 text-green-700"
                            : "bg-red-100 text-red-700"
                        }`}
                      >
                        {payment.paymentStatus}
                      </span>
                    </td>

                    <td className="px-4 py-4 text-right">
                      <button
                        type="button"
                        onClick={() => onView?.(payment._id)}
                        className="inline-flex items-center gap-2 rounded-lg border border-gray-200 px-3 py-2 text-xs font-medium text-gray-700 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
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
        <div className="flex flex-col gap-3 border-t border-gray-100 px-4 py-4 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-sm text-gray-500">
            Showing {payments.length} of {pagination.totalRecords} records
          </p>

          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              disabled={page <= 1 || loading}
              onClick={() => setPage((current) => current - 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <span className="px-2 text-sm text-gray-700">
              Page {pagination.currentPage} of{" "}
              {Math.max(1, pagination.totalPages)}
            </span>

            <button
              type="button"
              disabled={
                page >= pagination.totalPages || loading ||
                pagination.totalPages === 0
              }
              onClick={() => setPage((current) => current + 1)}
              className="rounded-lg border border-gray-200 p-2 text-gray-600 hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
