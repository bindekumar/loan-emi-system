
"use client";

import { useCallback, useState } from "react";
import {
  Users,
  UserPlus,
  RefreshCw,
  ClipboardList,
  ShieldCheck,
  ChevronRight,
  X,
} from "lucide-react";

import KYCForm from "@/src/features/kyc/components/kyc-form/kyc-form";
import KYCList from "@/src/features/kyc/components/kyc-list/kyc-list";
import KYCDetails from "@/src/features/kyc/components/kyc-details/kyc-details";

import type { KYCResponse } from "@/src/features/kyc/types/kyc.types";

export default function KYCManagementPage() {
  const [showForm, setShowForm] = useState(false);
  const [formKey, setFormKey] = useState(0);
  const [refreshKey, setRefreshKey] = useState(0);
  const [selectedMember, setSelectedMember] = useState<string | null>(null);

  const handleRefresh = useCallback(() => {
    setRefreshKey((previous) => previous + 1);
  }, []);

  const handleRegistrationSuccess = useCallback(() => {
    handleRefresh();
    setShowForm(false);
    setFormKey((previous) => previous + 1);
  }, [handleRefresh]);

  const handleCloseDetails = useCallback(() => {
    setSelectedMember(null);
  }, []);

  const handleDetailsUpdated = useCallback(() => {
    handleRefresh();
  }, [handleRefresh]);

  // Receive complete member object from KYCList
  const handleViewMember = useCallback((member: KYCResponse) => {
    if (!member?._id) {
      console.error("Member ID not found:", member);
      return;
    }

    setSelectedMember(member._id);
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6 lg:px-8">

        {/* Header */}
        <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
          <div>
            <div className="mb-3 flex items-center gap-2 text-sm text-slate-500">
              <span>Administration</span>
              <ChevronRight size={15} />
              <span className="font-medium text-[#14243A]">
                KYC Management
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <h1 className="text-2xl font-bold tracking-tight text-[#14243A] sm:text-3xl">
                KYC Management
              </h1>

              <span className="inline-flex items-center gap-1.5 rounded-full border border-blue-100 bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
                <ShieldCheck size={14} />
                Member Verification
              </span>
            </div>

            <p className="mt-2 text-sm text-slate-500">
              Register members, manage KYC documents and verify member details.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleRefresh}
              className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50"
            >
              <RefreshCw size={16} />
              Refresh Members
            </button>

            <button
              type="button"
              onClick={() => setShowForm((previous) => !previous)}
              className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#14243A] px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203955]"
            >
              {showForm ? <X size={17} /> : <UserPlus size={17} />}
              {showForm ? "Close Registration" : "New Member"}
            </button>
          </div>
        </div>

        {/* Registration Form */}
        {showForm && (
          <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
            <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-blue-50 text-blue-700">
                  <UserPlus size={20} />
                </div>

                <div>
                  <h2 className="font-semibold text-[#14243A]">
                    New Member Registration
                  </h2>
                  <p className="text-xs text-slate-500">
                    Enter member information and upload KYC documents.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowForm(false)}
                className="inline-flex items-center gap-2 self-start rounded-lg px-3 py-2 text-sm font-medium text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 sm:self-center"
              >
                <X size={16} />
                Close
              </button>
            </div>

            <div className="p-5">
              <KYCForm
                key={formKey}
                onSuccess={handleRegistrationSuccess}
              />
            </div>
          </section>
        )}

        {/* Member Records */}
        <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-col justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-100 text-[#14243A]">
                <ClipboardList size={20} />
              </div>

              <div>
                <h2 className="font-semibold text-[#14243A]">
                  Member Records
                </h2>
                <p className="text-xs text-slate-500">
                  View, search and manage registered members.
                </p>
              </div>
            </div>

            <div className="inline-flex items-center gap-2 self-start rounded-lg bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 sm:self-center">
              <Users size={15} />
              Member Directory
            </div>
          </div>

          <div className="p-5">
            <KYCList
              refreshKey={refreshKey}
              onView={handleViewMember}
            />
          </div>
        </section>

        {/* Footer */}
        <div className="flex flex-col justify-between gap-2 border-t border-slate-200 pt-4 text-xs text-slate-400 sm:flex-row">
          <p>Loan Management System</p>
          <p>KYC Management · Secure Member Records</p>
        </div>
      </div>

      {/* Member Details - KYCDetails manages its own modal */}
      {selectedMember && (
        <KYCDetails
          memberId={selectedMember}
          onClose={handleCloseDetails}
          onUpdated={handleDetailsUpdated}
        />
      )}
    </div>
  );
}
