
"use client";

import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";

import {
  ArrowLeft,
  RefreshCw,
  AlertCircle,
  CalendarDays,
  IndianRupee,
  Percent,
  Clock,
  User,
  FileText,
  Hash,
  Phone,
} from "lucide-react";

import { getLoanById } from "../../viewmodels/loan.viewmodel";
import type { LoanResponse } from "../../types/loan.types";

interface LoanDetailsProps {
  loanId: string;
  onBack?: () => void;
}

interface LoanMember {
  _id: string;
  memberId: string;
  fullName: string;
  mobile?: string;
}

const statusStyles: Record<string, string> = {
  pending: "bg-amber-50 text-amber-700 border-amber-200",
  approved: "bg-blue-50 text-blue-700 border-blue-200",
  rejected: "bg-red-50 text-red-700 border-red-200",
  disbursed: "bg-green-50 text-green-700 border-green-200",
  closed: "bg-slate-100 text-slate-700 border-slate-200",
};

const formatCurrency = (amount: number): string => {
  const safeAmount = Number(amount);

  if (!Number.isFinite(safeAmount)) {
    return "₹0.00";
  }

  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(safeAmount);
};

const formatDate = (date?: Date | string): string => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(parsedDate);
};

// Safely read populated member information.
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

function DetailCard({
  label,
  value,
  icon,
}: {
  label: string;
  value: string;
  icon: ReactNode;
}) {
  return (
    <div className="rounded-xl border border-slate-100 bg-white p-4">
      <div className="flex items-center gap-2 text-slate-400">
        {icon}
        <span className="text-xs font-medium">{label}</span>
      </div>

      <p className="mt-3 break-words text-base font-semibold text-slate-900">
        {value}
      </p>
    </div>
  );
}

export default function LoanDetails({
  loanId,
  onBack,
}: LoanDetailsProps) {
  const [loan, setLoan] = useState<LoanResponse | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchDetails = useCallback(async () => {
    if (!loanId?.trim()) {
      setLoan(null);
      setError("Loan ID is required.");
      setLoading(false);
      return;
    }

    setLoading(true);
    setError("");

    try {
      const result = await getLoanById(loanId);

      if (!result) {
        setLoan(null);
        setError("Loan details not found.");
        return;
      }

      setLoan(result);
    } catch (err) {
      setLoan(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load loan details."
      );
    } finally {
      setLoading(false);
    }
  }, [loanId]);

  useEffect(() => {
    void fetchDetails();
  }, [fetchDetails]);

  // Loading State
  if (loading) {
    return (
      <div className="flex min-h-[300px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <RefreshCw className="h-7 w-7 animate-spin text-blue-600" />

        <p className="mt-3 text-sm text-slate-500">
          Loading loan details...
        </p>
      </div>
    );
  }

  // Error State
  if (error || !loan) {
    return (
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6">
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error || "Loan details not found."}</span>
        </div>

        <div className="flex flex-wrap gap-3">
          <button
            type="button"
            onClick={() => void fetchDetails()}
            className="inline-flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-blue-700"
          >
            <RefreshCw className="h-4 w-4" />
            Retry
          </button>

          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
            >
              Go Back
            </button>
          )}
        </div>
      </div>
    );
  }

  const status = loan.status;

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-start gap-3">
          {onBack && (
            <button
              type="button"
              onClick={onBack}
              className="rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Go back"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>
          )}

          <div>
            <h2 className="text-xl font-semibold text-slate-900">
              Loan Details
            </h2>

            <p className="mt-1 text-sm text-slate-500">
              Application ID: {loan.loanId}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void fetchDetails()}
          className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-4 w-4" />
          Refresh
        </button>
      </div>

      {/* Status */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-5">
        <div>
          <p className="text-sm text-slate-500">
            Current Loan Status
          </p>

          <span
            className={`mt-2 inline-flex rounded-full border px-3 py-1 text-xs font-semibold capitalize ${
              statusStyles[status] ??
              "border-slate-200 bg-slate-100 text-slate-700"
            }`}
          >
            {status}
          </span>
        </div>

        <div className="text-right">
          <p className="text-sm text-slate-500">Loan ID</p>

          <p className="mt-1 font-semibold text-slate-900">
            {loan.loanId}
          </p>
        </div>
      </div>

      {/* Member Information */}
      <section className="rounded-2xl border border-blue-100 bg-blue-50/40 p-5">
        <h3 className="mb-4 text-base font-semibold text-slate-900">
          Member Information
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailCard
            label="Member Name"
            value={getMemberName(loan.member)}
            icon={<User className="h-4 w-4" />}
          />

          <DetailCard
            label="Member ID"
            value={getMemberIdentifier(loan.member) || "N/A"}
            icon={<Hash className="h-4 w-4" />}
          />

          <DetailCard
            label="Mobile Number"
            value={getMemberMobile(loan.member) || "N/A"}
            icon={<Phone className="h-4 w-4" />}
          />
        </div>
      </section>

      {/* Loan Summary */}
      <section>
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          Loan Summary
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <DetailCard
            label="Principal Amount"
            value={formatCurrency(loan.principalAmount)}
            icon={<IndianRupee className="h-4 w-4" />}
          />

          <DetailCard
            label="Monthly EMI"
            value={formatCurrency(loan.emiAmount)}
            icon={<CalendarDays className="h-4 w-4" />}
          />

          <DetailCard
            label="Total Interest"
            value={formatCurrency(loan.totalInterest)}
            icon={<Percent className="h-4 w-4" />}
          />

          <DetailCard
            label="Total Payable"
            value={formatCurrency(loan.totalPayable)}
            icon={<IndianRupee className="h-4 w-4" />}
          />

          <DetailCard
            label="Outstanding Amount"
            value={formatCurrency(loan.outstandingAmount)}
            icon={<IndianRupee className="h-4 w-4" />}
          />

          <DetailCard
            label="Duration"
            value={`${loan.durationMonths} Months`}
            icon={<Clock className="h-4 w-4" />}
          />
        </div>
      </section>

      {/* Application Information */}
      <section>
        <h3 className="mb-3 text-base font-semibold text-slate-900">
          Application Information
        </h3>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <DetailCard
            label="Interest Rate"
            value={`${loan.annualInterestRate}% per year`}
            icon={<Percent className="h-4 w-4" />}
          />

          <DetailCard
            label="Interest Type"
            value={
              loan.interestType === "reducing"
                ? "Reducing Balance"
                : "Flat Interest"
            }
            icon={<FileText className="h-4 w-4" />}
          />

          <DetailCard
            label="Disbursement Reference"
            value={loan.disbursementReference || "Not Disbursed"}
            icon={<Hash className="h-4 w-4" />}
          />

          <DetailCard
            label="Application Date"
            value={formatDate(loan.createdAt)}
            icon={<CalendarDays className="h-4 w-4" />}
          />

          <DetailCard
            label="Disbursement Date"
            value={formatDate(loan.disbursedAt)}
            icon={<CalendarDays className="h-4 w-4" />}
          />
        </div>
      </section>

      {/* Loan Purpose */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5">
        <h3 className="text-base font-semibold text-slate-900">
          Loan Purpose
        </h3>

        <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600">
          {loan.purpose || "No purpose information available."}
        </p>
      </section>

      {/* Rejection Information */}
      {loan.status === "rejected" && loan.rejectionReason && (
        <section className="rounded-2xl border border-red-200 bg-red-50 p-5">
          <h3 className="text-base font-semibold text-red-800">
            Rejection Reason
          </h3>

          <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-red-700">
            {loan.rejectionReason}
          </p>
        </section>
      )}
    </div>
  );
}
