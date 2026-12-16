
"use client";

import { useState } from "react";
import {
  CheckCircle2,
  XCircle,
  AlertCircle,
  Loader2,
  ShieldCheck,
  FileText,
} from "lucide-react";

import {
  approveLoan,
  rejectLoan,
} from "../../viewmodels/loan.viewmodel";

interface LoanApprovalProps {
  loanId: string;
  loanStatus: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function LoanApproval({
  loanId,
  loanStatus,
  onSuccess,
  onCancel,
}: LoanApprovalProps) {
  const [action, setAction] = useState<"approve" | "reject" | null>(null);
  const [rejectionReason, setRejectionReason] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isPending = loanStatus === "pending";

  const handleApprove = async () => {
    if (!loanId || loading) return;

    const confirmed = window.confirm(
      "Are you sure you want to approve this loan application?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await approveLoan(loanId);

      setSuccess("Loan application approved successfully.");
      setAction(null);

      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to approve loan application."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleReject = async () => {
    if (!loanId || loading) return;

    const reason = rejectionReason.trim();

    if (reason.length < 3) {
      setError("Rejection reason must contain at least 3 characters.");
      return;
    }

    if (reason.length > 500) {
      setError("Rejection reason cannot exceed 500 characters.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to reject this loan application?"
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await rejectLoan(loanId, reason);

      setSuccess("Loan application rejected successfully.");
      setRejectionReason("");
      setAction(null);

      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to reject loan application."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isPending) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />

          <div>
            <h3 className="font-semibold text-slate-900">
              Loan Action Unavailable
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              This loan is currently{" "}
              <span className="font-semibold capitalize">
                {loanStatus}
              </span>
              . Only pending loans can be approved or rejected.
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
          >
            Go Back
          </button>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-5 rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
      {/* Header */}
      <div className="flex items-start gap-3">
        <div className="rounded-xl bg-blue-50 p-3">
          <ShieldCheck className="h-6 w-6 text-blue-600" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Loan Approval
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Review the application and approve or reject this loan.
          </p>

          <p className="mt-2 text-xs font-medium text-slate-400">
            Loan ID: {loanId}
          </p>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success Message */}
      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {/* Action Buttons */}
      {!action && !success && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <button
            type="button"
            onClick={() => {
              setError("");
              void handleApprove();
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCircle2 className="h-5 w-5" />
            Approve Loan
          </button>

          <button
            type="button"
            onClick={() => {
              setError("");
              setAction("reject");
            }}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            <XCircle className="h-5 w-5" />
            Reject Loan
          </button>
        </div>
      )}

      {/* Rejection Form */}
      {action === "reject" && (
        <div className="space-y-4 rounded-xl border border-red-100 bg-red-50/50 p-4">
          <div className="flex items-center gap-2">
            <FileText className="h-5 w-5 text-red-600" />

            <h3 className="font-semibold text-slate-900">
              Rejection Reason
            </h3>
          </div>

          <div>
            <label
              htmlFor="rejectionReason"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Enter reason <span className="text-red-500">*</span>
            </label>

            <textarea
              id="rejectionReason"
              value={rejectionReason}
              onChange={(event) => {
                setRejectionReason(event.target.value);
                setError("");
              }}
              placeholder="Explain why this loan application is being rejected..."
              rows={4}
              maxLength={500}
              disabled={loading}
              className="w-full resize-y rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-red-400 focus:ring-2 focus:ring-red-100 disabled:opacity-60"
            />

            <p className="mt-1 text-right text-xs text-slate-400">
              {rejectionReason.length}/500 characters
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void handleReject()}
              disabled={loading || rejectionReason.trim().length < 3}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-red-600 px-4 py-3 text-sm font-semibold text-white hover:bg-red-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <XCircle className="h-4 w-4" />
              )}

              Confirm Rejection
            </button>

            <button
              type="button"
              onClick={() => {
                setAction(null);
                setRejectionReason("");
                setError("");
              }}
              disabled={loading}
              className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      {onCancel && !success && (
        <div className="border-t border-slate-100 pt-4">
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="text-sm font-medium text-slate-500 hover:text-slate-800 disabled:opacity-50"
          >
            Go Back
          </button>
        </div>
      )}
    </div>
  );
}
