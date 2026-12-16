
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  AlertCircle,
  ArrowLeft,
  CalendarDays,
  CheckCircle2,
  Clock,
  FileText,
  IndianRupee,
  RefreshCw,
  User,
} from "lucide-react";

import { getEMIById } from "../../viewmodels/emi.viewmodel";
import type { EMIResponse } from "../../types/emi.types";

interface EMIDetailsProps {
  emiId: string;
  onBack?: () => void;
}

function formatCurrency(amount: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);
}

function formatDate(date?: string | null) {
  if (!date) return "Not available";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "Invalid date";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
}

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

function getMemberMobile(member: EMIResponse["member"]) {
  return typeof member === "object" && member !== null
    ? member.mobile || "N/A"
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

export default function EMIDetails({
  emiId,
  onBack,
}: EMIDetailsProps) {
  const [emi, setEmi] = useState<EMIResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    if (!emiId) {
      setError("EMI ID is required.");
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError("");

      const result = await getEMIById(emiId);
      setEmi(result);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load EMI details."
      );
    } finally {
      setLoading(false);
    }
  }, [emiId]);

  useEffect(() => {
    void fetchDetails();
  }, [fetchDetails]);

  if (loading) {
    return (
      <div className="flex min-h-[300px] items-center justify-center rounded-xl border border-gray-200 bg-white">
        <div className="text-center text-gray-500">
          <RefreshCw
            size={28}
            className="mx-auto mb-3 animate-spin"
          />
          Loading EMI details...
        </div>
      </div>
    );
  }

  if (error || !emi) {
    return (
      <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-6">
        <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={18} className="shrink-0" />
          {error || "EMI record not found."}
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
            onClick={() => void fetchDetails()}
            className="inline-flex items-center gap-2 rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RefreshCw size={16} />
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-lg border border-gray-300 p-2 text-gray-600 hover:bg-gray-50"
              aria-label="Go back"
            >
              <ArrowLeft size={18} />
            </button>
          )}

          <div>
            <h2 className="text-xl font-bold text-gray-900">
              EMI Details
            </h2>

            <p className="mt-1 text-sm text-gray-500">
              {emi.emiId}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchDetails()}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-gray-300 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-50 disabled:opacity-50"
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* Status and amount */}
      <div className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-500">
              Installment Amount
            </p>

            <h3 className="mt-2 text-3xl font-bold text-gray-900">
              {formatCurrency(emi.emiAmount)}
            </h3>

            <p className="mt-2 text-sm text-gray-500">
              Installment #{emi.installmentNumber}
            </p>
          </div>

          <span
            className={`inline-flex w-fit rounded-full px-4 py-2 text-sm font-semibold capitalize ${getStatusStyle(
              emi.status
            )}`}
          >
            {emi.status}
          </span>
        </div>
      </div>

      {/* Amount Summary */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <InfoCard
          icon={<IndianRupee size={18} />}
          label="Principal Amount"
          value={formatCurrency(emi.principalAmount)}
        />

        <InfoCard
          icon={<IndianRupee size={18} />}
          label="Interest Amount"
          value={formatCurrency(emi.interestAmount)}
        />

        <InfoCard
          icon={<IndianRupee size={18} />}
          label="Outstanding Amount"
          value={formatCurrency(emi.outstandingAmount)}
        />
      </div>

      {/* Member Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
          <User size={19} className="text-blue-600" />
          <h3 className="font-semibold text-gray-900">
            Member Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          <DetailItem
            label="Member Name"
            value={getMemberName(emi.member)}
          />

          <DetailItem
            label="Member ID"
            value={getMemberId(emi.member)}
          />

          <DetailItem
            label="Mobile Number"
            value={getMemberMobile(emi.member)}
          />
        </div>
      </section>

      {/* EMI Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
          <FileText size={19} className="text-blue-600" />
          <h3 className="font-semibold text-gray-900">
            Installment Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <DetailItem
            label="EMI ID"
            value={emi.emiId}
          />

          <DetailItem
            label="Loan ID"
            value={getLoanId(emi.loan)}
          />

          <DetailItem
            label="Installment Number"
            value={`#${emi.installmentNumber}`}
          />

          <DetailItem
            label="Due Date"
            value={formatDate(emi.dueDate)}
          />

          <DetailItem
            label="Paid Amount"
            value={formatCurrency(emi.paidAmount)}
          />

          <DetailItem
            label="Outstanding Amount"
            value={formatCurrency(emi.outstandingAmount)}
          />
        </div>
      </section>

      {/* Payment Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
          <CheckCircle2 size={19} className="text-blue-600" />
          <h3 className="font-semibold text-gray-900">
            Payment Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            label="Payment Status"
            value={emi.status.toUpperCase()}
          />

          <DetailItem
            label="Paid Date"
            value={formatDate(emi.paidAt)}
          />

          <DetailItem
            label="Total Paid"
            value={formatCurrency(emi.paidAmount)}
          />

          <DetailItem
            label="Remaining Amount"
            value={formatCurrency(emi.outstandingAmount)}
          />
        </div>
      </section>

      {/* Record Information */}
      <section className="rounded-xl border border-gray-200 bg-white p-5">
        <div className="mb-4 flex items-center gap-2 border-b border-gray-100 pb-3">
          <Clock size={19} className="text-blue-600" />
          <h3 className="font-semibold text-gray-900">
            Record Information
          </h3>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <DetailItem
            label="Created At"
            value={formatDate(emi.createdAt)}
          />

          <DetailItem
            label="Last Updated"
            value={formatDate(emi.updatedAt)}
          />
        </div>
      </section>
    </div>
  );
}

interface InfoCardProps {
  icon: React.ReactNode;
  label: string;
  value: string;
}

function InfoCard({ icon, label, value }: InfoCardProps) {
  return (
    <div className="rounded-xl border border-gray-200 bg-white p-4">
      <div className="flex items-center gap-2 text-gray-500">
        {icon}
        <span className="text-sm">{label}</span>
      </div>

      <p className="mt-3 text-xl font-bold text-gray-900">
        {value}
      </p>
    </div>
  );
}

interface DetailItemProps {
  label: string;
  value: string;
}

function DetailItem({ label, value }: DetailItemProps) {
  return (
    <div>
      <p className="text-xs font-medium uppercase tracking-wide text-gray-500">
        {label}
      </p>

      <p className="mt-1 break-words text-sm font-semibold text-gray-800">
        {value}
      </p>
    </div>
  );
}
