
"use client";

import { useState } from "react";
import {
  Banknote,
  CheckCircle2,
  AlertCircle,
  Loader2,
  Hash,
  ShieldCheck,
} from "lucide-react";

import { disburseLoan } from "../../viewmodels/loan.viewmodel";

interface LoanDisbursementProps {
  loanId: string;
  loanStatus: string;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export default function LoanDisbursement({
  loanId,
  loanStatus,
  onSuccess,
  onCancel,
}: LoanDisbursementProps) {
  const [reference, setReference] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const isApproved = loanStatus === "approved";

  const handleDisbursement = async () => {
    if (loading) return;

    const cleanReference = reference.trim();

    if (!loanId?.trim()) {
      setError("Loan ID is required.");
      return;
    }

    if (!isApproved) {
      setError("Only approved loans can be disbursed.");
      return;
    }

    if (cleanReference.length < 1 || cleanReference.length > 100) {
      setError("Reference must contain between 1 and 100 characters.");
      return;
    }

    const confirmed = window.confirm(
      "Are you sure you want to disburse this loan? This action cannot be repeated."
    );

    if (!confirmed) return;

    setLoading(true);
    setError("");
    setSuccess("");

    try {
      await disburseLoan(loanId, cleanReference);

      setSuccess("Loan disbursed successfully.");
      setReference("");

      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to disburse loan."
      );
    } finally {
      setLoading(false);
    }
  };

  if (!isApproved) {
    return (
      <div className="rounded-2xl border border-slate-200 bg-white p-5 sm:p-6">
        <div className="flex items-start gap-3">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-500" />

          <div>
            <h3 className="font-semibold text-slate-900">
              Disbursement Unavailable
            </h3>

            <p className="mt-1 text-sm text-slate-500">
              Only approved loans can be disbursed. Current status:{" "}
              <span className="font-semibold capitalize">
                {loanStatus}
              </span>
              .
            </p>
          </div>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="mt-4 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-medium text-slate-700 hover:bg-slate-50"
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
        <div className="rounded-xl bg-green-50 p-3">
          <Banknote className="h-6 w-6 text-green-600" />
        </div>

        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Loan Disbursement
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            Enter the transaction reference to disburse this approved loan.
          </p>

          <p className="mt-2 text-xs font-medium text-slate-400">
            Loan ID: {loanId}
          </p>
        </div>
      </div>

      {/* Information */}
      <div className="flex items-start gap-2 rounded-xl border border-blue-100 bg-blue-50 p-4 text-sm text-blue-700">
        <ShieldCheck className="mt-0.5 h-5 w-5 shrink-0" />

        <p>
          Verify the payment transaction before submitting. The loan
          can only be disbursed once.
        </p>
      </div>

      {/* Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Success */}
      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{success}</span>
        </div>
      )}

      {!success && (
        <>
          {/* Reference Input */}
          <div>
            <label
              htmlFor="disbursementReference"
              className="mb-2 block text-sm font-medium text-slate-700"
            >
              Disbursement / Transaction Reference{" "}
              <span className="text-red-500">*</span>
            </label>

            <div className="relative">
              <Hash className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />

              <input
                id="disbursementReference"
                type="text"
                value={reference}
                onChange={(event) => {
                  setReference(event.target.value);
                  setError("");
                }}
                placeholder="Enter bank transaction reference"
                maxLength={100}
                disabled={loading}
                autoComplete="off"
                className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-green-500 focus:ring-2 focus:ring-green-100 disabled:opacity-60"
              />
            </div>

            <p className="mt-1 text-xs text-slate-400">
              {reference.length}/100 characters
            </p>
          </div>

          {/* Actions */}
          <div className="flex flex-col gap-3 sm:flex-row">
            <button
              type="button"
              onClick={() => void handleDisbursement()}
              disabled={loading || !reference.trim()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl bg-green-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-green-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {loading ? (
                <Loader2 className="h-5 w-5 animate-spin" />
              ) : (
                <Banknote className="h-5 w-5" />
              )}

              {loading ? "Processing..." : "Confirm Disbursement"}
            </button>

            {onCancel && (
              <button
                type="button"
                onClick={onCancel}
                disabled={loading}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>
            )}
          </div>
        </>
      )}
    </div>
  );
}
