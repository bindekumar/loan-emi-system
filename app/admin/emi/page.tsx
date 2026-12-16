
"use client";

import { useCallback, useState } from "react";
import {
  ArrowLeft,
  RefreshCw,
  FileText,
  List,
  AlertCircle,
  CheckCircle2,
  CalendarDays,
  Receipt,
} from "lucide-react";

import type { EMIResponse } from "@/src/features/emi/types/emi.types";

import {
  getEMIById,
} from "@/src/features/emi/viewmodels/emi.viewmodel";

import EMIList from "@/src/features/emi/components/emi-list/emi-list";
import EMIDetails from "@/src/features/emi/components/emi-details/emi-details";
import EMISchedule from "@/src/features/emi/components/emi-schedule/emi-schedule";

type PageView = "list" | "details" | "schedule";

export default function EMIPage() {
  const [view, setView] = useState<PageView>("list");

  const [selectedEMIId, setSelectedEMIId] = useState("");
  const [selectedEMI, setSelectedEMI] =
    useState<EMIResponse | null>(null);

  const [selectedLoanId, setSelectedLoanId] = useState("");

  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingEMI, setLoadingEMI] = useState(false);
  const [error, setError] = useState("");

  // Refresh EMI List
  const refreshList = useCallback(() => {
    setRefreshKey((current) => current + 1);
  }, []);

  // Load Selected EMI
  const loadSelectedEMI = useCallback(async (emiId: string) => {
    if (!emiId) return;

    setLoadingEMI(true);
    setError("");

    try {
      const result = await getEMIById(emiId);

      setSelectedEMI(result);
      setSelectedEMIId(emiId);
    } catch (err) {
      setSelectedEMI(null);

      setError(
        err instanceof Error
          ? err.message
          : "Unable to load EMI information."
      );
    } finally {
      setLoadingEMI(false);
    }
  }, []);

  // Open EMI Details
  const handleViewEMI = async (emiId: string) => {
    setSelectedEMIId(emiId);
    setSelectedEMI(null);
    setSelectedLoanId("");
    setError("");
    setView("details");

    await loadSelectedEMI(emiId);
  };

  // Extract Loan ID from EMI
  const handleViewSchedule = () => {
    if (!selectedEMI) return;

    const loan = selectedEMI.loan;

    const loanId =
      typeof loan === "string"
        ? loan
        : loan?._id;

    if (!loanId) {
      setError("Loan information is not available for this EMI.");
      return;
    }

    setSelectedLoanId(String(loanId));
    setError("");
    setView("schedule");
  };

  // Return to EMI List
  const handleBackToList = () => {
    setView("list");
    setSelectedEMIId("");
    setSelectedEMI(null);
    setSelectedLoanId("");
    setError("");
  };

  // Return to EMI Details
  const handleBackToDetails = () => {
    setView("details");
    setError("");
  };

  return (
    <div className="min-h-screen space-y-6 bg-slate-50 p-4 sm:p-6 lg:p-8">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-[#14243A] p-3 text-white">
            <Receipt className="h-6 w-6" />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              EMI Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage EMI installments, payment status and repayment schedules.
            </p>
          </div>
        </div>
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
          EMI Records
        </button>

        {view === "details" && (
          <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-[#14243A]">
            <FileText className="h-4 w-4" />
            EMI Details
          </span>
        )}

        {view === "schedule" && (
          <span className="inline-flex items-center gap-2 rounded-lg bg-blue-50 px-4 py-2 text-sm font-medium text-[#14243A]">
            <CalendarDays className="h-4 w-4" />
            EMI Schedule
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

      {/* EMI List */}
      {view === "list" && (
        <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
          <EMIList
            onView={handleViewEMI}
            refreshKey={refreshKey}
          />
        </section>
      )}

      {/* EMI Details */}
      {view === "details" && (
        <div className="space-y-6">

          <button
            type="button"
            onClick={handleBackToList}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to EMI List
          </button>

          {/* Loading */}
          {loadingEMI && (
            <div className="flex min-h-[150px] flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
              <RefreshCw className="h-7 w-7 animate-spin text-[#14243A]" />

              <p className="mt-3 text-sm text-slate-500">
                Loading EMI information...
              </p>
            </div>
          )}

          {/* Details */}
          {!loadingEMI && selectedEMI && (
            <>
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <EMIDetails
                  emiId={selectedEMIId}
                  onBack={handleBackToList}
                />
              </section>

              {/* View Loan Schedule */}
              <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <CalendarDays className="h-6 w-6 text-[#14243A]" />

                    <div>
                      <h3 className="font-semibold text-slate-900">
                        Loan EMI Schedule
                      </h3>

                      <p className="mt-1 text-sm text-slate-500">
                        View all installments generated for this loan.
                      </p>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={handleViewSchedule}
                    className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
                  >
                    <CalendarDays className="h-4 w-4" />
                    View Full Schedule
                  </button>
                </div>
              </section>

              {/* EMI Status */}
              <div className="flex items-center gap-3 rounded-2xl border border-slate-200 bg-white p-5">
                <CheckCircle2 className="h-6 w-6 text-green-600" />

                <div>
                  <p className="font-semibold text-slate-900">
                    EMI Record Available
                  </p>

                  <p className="mt-1 text-sm text-slate-500">
                    Payment collection and EMI status updates will be handled through the Payments & Collection module.
                  </p>
                </div>
              </div>
            </>
          )}

          {/* No EMI Found */}
          {!loadingEMI && !selectedEMI && !error && (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center">
              <AlertCircle className="mx-auto h-8 w-8 text-slate-400" />

              <p className="mt-3 text-sm text-slate-500">
                EMI information not found.
              </p>

              <button
                type="button"
                onClick={handleBackToList}
                className="mt-4 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-[#14243A]"
              >
                Back to EMI List
              </button>
            </div>
          )}
        </div>
      )}

      {/* Loan EMI Schedule */}
      {view === "schedule" && (
        <div className="space-y-6">

          <button
            type="button"
            onClick={handleBackToDetails}
            className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to EMI Details
          </button>

          <section className="rounded-2xl border border-slate-200 bg-white p-4 sm:p-6">
            <EMISchedule
              loanId={selectedLoanId}
              onBack={handleBackToDetails}
            />
          </section>
        </div>
      )}
    </div>
  );
}
