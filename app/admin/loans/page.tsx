
"use client";

import { useCallback, useState } from "react";
import {
  ArrowLeft,
  Plus,
  RefreshCw,
  FileText,
  List,
  AlertCircle,
  CheckCircle2,
  ShieldCheck,
  Banknote,
} from "lucide-react";
import { LoanResponse } from "@/src/features/loan/types/loan.types";
import { getLoanById } from "@/src/features/loan/viewmodels/loan.viewmodel";
import LoanList from "@/src/features/loan/components/loan-list/loan-list"; 
import LoanForm from "@/src/features/loan/components/loan-form/loan-form";
import LoanDetails from "@/src/features/loan/components/loan-details/loan-details";
import LoanDisbursement from "@/src/features/loan/components/loan-disbursement/loan-disbursement";
import LoanApproval from "@/src/features/loan/components/loan-approval/loan-approval";


type PageView = "list" | "create" | "details";

export default function LoansPage() {
  const [view, setView] = useState<PageView>("list");

  const [selectedLoanId, setSelectedLoanId] = useState("");
  const [selectedLoan, setSelectedLoan] =
    useState<LoanResponse | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingLoan, setLoadingLoan] = useState(false);
  const [error, setError] = useState("");

  // Refresh Loan List
  const refreshList = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  // Load Selected Loan
  const loadSelectedLoan = useCallback(async (loanId: string) => {
    if (!loanId) return;

    setLoadingLoan(true);
    setError("");

    try {
      const result = await getLoanById(loanId);

      setSelectedLoan(result);
      setSelectedLoanId(loanId);
    } catch (err) {
      setSelectedLoan(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load loan information."
      );
    } finally {
      setLoadingLoan(false);
    }
  }, []);

  // Open Loan Details
  const handleViewLoan = async (loanId: string) => {
    setSelectedLoanId(loanId);
    setSelectedLoan(null);
    setError("");
    setView("details");

    await loadSelectedLoan(loanId);
  };

  // Return to Loan List
  const handleBackToList = () => {
    setView("list");
    setSelectedLoanId("");
    setSelectedLoan(null);
    setError("");
  };

  // After Loan Creation
  const handleCreateSuccess = () => {
    refreshList();
    handleBackToList();
  };

  // After Approval / Rejection / Disbursement
  const handleActionSuccess = async () => {
    refreshList();

    if (selectedLoanId) {
      await loadSelectedLoan(selectedLoanId);
    }
  };


  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#14243A] p-3 text-white">
            <Banknote className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Loan Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage loan applications, approvals and disbursements.
            </p>
          </div>
        </div>

        {view === "list" && (
          <button
            type="button"
            onClick={() => setView("create")}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            <Plus className="h-5 w-5" />
            New Loan Application
          </button>
        )}
      </div>

      {/* Navigation */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-4">
        <button
          type="button"
          onClick={handleBackToList}
          className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm font-medium transition ${
            view === "list"
              ? "bg-blue-50 text-[#14243A]"
              : "text-slate-600 hover:bg-white"
          }`}
        >
          <List className="h-4 w-4" />
          Loan Applications
        </button>

        {view === "create" && (
          <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-[#14243A]">
            <Plus className="h-4 w-4" />
            New Application
          </span>
        )}

        {view === "details" && (
          <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-[#14243A]">
            <FileText className="h-4 w-4" />
            Loan Details
          </span>
        )}
      </div>

      {/* Global Error */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" />

          <div className="flex-1">
            {error}
          </div>

          <button
            type="button"
            onClick={() => setError("")}
            className="text-xs font-semibold hover:underline"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Loan List */}
      {view === "list" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <LoanList
            onView={handleViewLoan}
            refreshKey={refreshKey}
          />
        </section>
      )}

      {/* Create Loan */}
      {view === "create" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <div className="mb-5 flex items-center gap-3">
            <button
              type="button"
              onClick={handleBackToList}
              className="rounded-lg border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Back to loan list"
            >
              <ArrowLeft className="h-5 w-5" />
            </button>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Create Loan Application
              </h2>

              <p className="text-sm text-slate-500">
                Enter member details and loan information.
              </p>
            </div>
          </div>

          <LoanForm
            onSuccess={handleCreateSuccess}
            onCancel={handleBackToList}
          />
        </section>
      )}

      {/* Loan Details */}
      {view === "details" && (
        <div className="space-y-6">

          {/* Back Button */}
          <button
            type="button"
            onClick={handleBackToList}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Loan List
          </button>

          {/* Loading */}
          {loadingLoan && (
            <div className="flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <RefreshCw className="h-7 w-7 animate-spin text-[#14243A]" />

              <p className="mt-3 text-sm text-slate-500">
                Loading loan information...
              </p>
            </div>
          )}

          {/* Details and Actions */}
          {!loadingLoan && selectedLoan && (
            <>
              <LoanDetails
                loanId={selectedLoanId}
                onBack={handleBackToList}
              />

              {/* Approval / Rejection */}
              {selectedLoan.status === "pending" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <ShieldCheck className="h-5 w-5 text-[#14243A]" />

                    <h3 className="text-lg font-semibold text-slate-900">
                      Loan Approval
                    </h3>
                  </div>

                  <LoanApproval
                    loanId={selectedLoan._id}
                    loanStatus={selectedLoan.status}
                    onSuccess={handleActionSuccess}
                    onCancel={handleBackToList}
                  />
                </section>
              )}

              {/* Disbursement */}
              {selectedLoan.status === "approved" && (
                <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                  <div className="mb-4 flex items-center gap-3">
                    <Banknote className="h-5 w-5 text-green-600" />

                    <h3 className="text-lg font-semibold text-slate-900">
                      Loan Disbursement
                    </h3>
                  </div>

                  <LoanDisbursement
                    loanId={selectedLoan._id}
                    loanStatus={selectedLoan.status}
                    onSuccess={handleActionSuccess}
                    onCancel={handleBackToList}
                  />
                </section>
              )}

              {/* Status Information */}
              {(selectedLoan.status === "disbursed" ||
                selectedLoan.status === "closed" ||
                selectedLoan.status === "rejected") && (
                <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
                  <CheckCircle2 className="h-6 w-6 text-green-600" />

                  <div>
                    <p className="font-semibold capitalize text-slate-900">
                      Loan {selectedLoan.status}
                    </p>

                    <p className="mt-1 text-sm text-slate-500">
                      No further approval or disbursement action is available.
                    </p>
                  </div>
                </div>
              )}
            </>
          )}

          {/* No Loan Found */}
          {!loadingLoan && !selectedLoan && !error && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-slate-400" />

              <p className="mt-3 text-sm text-slate-500">
                Loan information not found.
              </p>

              <button
                type="button"
                onClick={handleBackToList}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#14243A]"
              >
                Back to Loan List
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
