
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  CalendarDays,
  IndianRupee,
  RefreshCw,
} from "lucide-react";

import { getEMIsByLoanId } from "../../viewmodels/emi.viewmodel";
import type { EMIResponse } from "../../types/emi.types";

interface EMIScheduleProps {
  loanId: string;
  onBack?: () => void;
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

export default function EMISchedule({
  loanId,
  onBack,
}: EMIScheduleProps) {
  const [emis, setEmis] = useState<EMIResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchSchedule = useCallback(async () => {
    if (!loanId) {
      setError("Loan ID is required.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getEMIsByLoanId(loanId);
      setEmis(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load EMI schedule."
      );
    } finally {
      setLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    void fetchSchedule();
  }, [fetchSchedule]);

  const totalEMI = emis.reduce(
    (sum, emi) => sum + emi.emiAmount,
    0
  );

  const totalPaid = emis.reduce(
    (sum, emi) => sum + emi.paidAmount,
    0
  );

  const totalOutstanding = emis.reduce(
    (sum, emi) => sum + emi.outstandingAmount,
    0
  );

  const paidInstallments = emis.filter(
    (emi) => emi.status === "paid"
  ).length;

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-xl font-bold text-gray-900">
            EMI Repayment Schedule
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Loan ID: {loanId}
          </p>
        </div>

        <div className="flex gap-2">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50"
            >
              Back
            </button>
          )}

          <button
            type="button"
            onClick={() => void fetchSchedule()}
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>
        </div>
      </div>

      {error && (
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          {error}
        </div>
      )}

      {/* Summary Cards */}
      {!loading && !error && emis.length > 0 && (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
          <SummaryCard
            title="Total Installments"
            value={String(emis.length)}
            description="Scheduled installments"
          />

          <SummaryCard
            title="Paid Installments"
            value={`${paidInstallments} / ${emis.length}`}
            description="Successfully paid"
          />

          <SummaryCard
            title="Total Paid"
            value={formatCurrency(totalPaid)}
            description="Amount collected"
          />

          <SummaryCard
            title="Outstanding"
            value={formatCurrency(totalOutstanding)}
            description="Remaining amount"
          />
        </div>
      )}

      {/* Schedule Table */}
      <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
        <div className="flex items-center justify-between border-b border-gray-200 px-4 py-3">
          <div>
            <h3 className="font-semibold text-gray-800">
              Installment Details
            </h3>
            <p className="mt-1 text-xs text-gray-500">
              Total scheduled amount: {formatCurrency(totalEMI)}
            </p>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full min-w-[850px] text-left text-sm">
            <thead className="bg-gray-50 text-xs uppercase text-gray-500">
              <tr>
                <th className="px-4 py-3">Installment</th>
                <th className="px-4 py-3">Due Date</th>
                <th className="px-4 py-3">Principal</th>
                <th className="px-4 py-3">Interest</th>
                <th className="px-4 py-3">EMI Amount</th>
                <th className="px-4 py-3">Paid</th>
                <th className="px-4 py-3">Outstanding</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-gray-100">
              {loading ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    <RefreshCw
                      size={22}
                      className="mx-auto mb-2 animate-spin"
                    />
                    Loading installment schedule...
                  </td>
                </tr>
              ) : emis.length === 0 ? (
                <tr>
                  <td
                    colSpan={8}
                    className="px-4 py-12 text-center text-gray-500"
                  >
                    <CalendarDays
                      size={30}
                      className="mx-auto mb-2 text-gray-400"
                    />
                    No EMI schedule found for this loan.
                  </td>
                </tr>
              ) : (
                emis.map((emi) => (
                  <tr key={emi._id} className="hover:bg-gray-50">
                    <td className="px-4 py-4 font-semibold text-gray-800">
                      #{emi.installmentNumber}
                      <p className="mt-1 text-xs font-normal text-blue-600">
                        {emi.emiId}
                      </p>
                    </td>

                    <td className="px-4 py-4 text-gray-600">
                      {formatDate(emi.dueDate)}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {formatCurrency(emi.principalAmount)}
                    </td>

                    <td className="px-4 py-4 text-gray-700">
                      {formatCurrency(emi.interestAmount)}
                    </td>

                    <td className="px-4 py-4 font-semibold text-gray-900">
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
                        className={`rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                          emi.status
                        )}`}
                      >
                        {emi.status}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

interface SummaryCardProps {
  title: string;
  value: string;
  description: string;
}

function SummaryCard({
  title,
  value,
  description,
}: SummaryCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <p className="text-sm text-gray-500">{title}</p>

      <p className="mt-2 text-xl font-bold text-gray-900">
        {value}
      </p>

      <p className="mt-1 text-xs text-gray-500">
        {description}
      </p>
    </div>
  );
}
