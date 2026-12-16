
"use client";

import { useState } from "react";
import {
  Building2,
  Plus,
  MapPin,
  X,
  RefreshCw,
  Eye,
  Pencil,
  Loader2,
} from "lucide-react";

import { useBranchViewModel } from "@/src/features/branch/viewmodels/branch.viewmodel";

import BranchForm from "@/src/features/branch/components/branch-form/branch-form";
import BranchList from "@/src/features/branch/components/branch-list/branch-list";

import type { BranchResponse } from "@/src/features/branch/types/branch.types";
import type { CreateBranchInput } from "@/src/features/branch/validations/branch.validation";

const emptyEditForm: CreateBranchInput = {
  branchName: "",
  branchCode: "",
  address: "",
  city: "",
  state: "Bihar",
  pincode: "",
  contactNumber: "",
};

export default function BranchesPage() {
  const {
    branches,
    pagination,
    selectedBranch,
    loading,
    submitting,
    actionLoading,
    error,
    successMessage,
    fetchBranches,
    createBranch,
    viewBranch,
    updateBranch,
    updateBranchStatus,
    deleteBranch,
    changePageSize,
    setSelectedBranch,
  } = useBranchViewModel();

  const [showForm, setShowForm] = useState(false);
  const [editingBranch, setEditingBranch] =
    useState<BranchResponse | null>(null);

  const [editData, setEditData] =
    useState<CreateBranchInput>(emptyEditForm);

  const [showDetails, setShowDetails] = useState(false);

  // CREATE BRANCH
  async function handleCreateBranch(data: CreateBranchInput) {
    const success = await createBranch(data);

    if (success) {
      setShowForm(false);
    }

    return success;
  }

  // VIEW BRANCH
  async function handleViewBranch(id: string) {
    const branch = await viewBranch(id);

    if (branch) {
      setShowDetails(true);
    }
  }

  // OPEN EDIT FORM
  function handleEditBranch(branch: BranchResponse) {
    setEditingBranch(branch);
    setShowForm(false);
    setShowDetails(false);

    setEditData({
      branchName: branch.branchName,
      branchCode: branch.branchCode,
      address: branch.address,
      city: branch.city,
      state: branch.state,
      pincode: branch.pincode,
      contactNumber: branch.contactNumber,
    });
  }

  // UPDATE BRANCH
  async function handleUpdateBranch(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!editingBranch) return;

    const success = await updateBranch(
      editingBranch._id,
      editData
    );

    if (success) {
      setEditingBranch(null);
      setEditData(emptyEditForm);
    }
  }

  // ACTIVATE / DEACTIVATE
  async function handleStatusChange(
    id: string,
    isActive: boolean
  ) {
    await updateBranchStatus(id, isActive);
  }

  // DELETE BRANCH
  async function handleDeleteBranch(
    id: string,
    branchName: string
  ) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${branchName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    await deleteBranch(id);
  }

  // CLOSE MODALS
  function closeDetails() {
    setShowDetails(false);
    setSelectedBranch(null);
  }

  function closeEditForm() {
    setEditingBranch(null);
    setEditData(emptyEditForm);
  }

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 pb-8">

      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-slate-400">
            <span>Administration</span>
            <span>/</span>
            <span className="text-[#14243A]">Branches</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Branch Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and manage your finance branches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setEditingBranch(null);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203955]"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Create New Branch"}
        </button>
      </div>

      {/* FEEDBACK MESSAGES */}
      {error && (
        <div className="rounded-xl border border-red-100 bg-red-50 p-4 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      {successMessage && (
        <div className="rounded-xl border border-emerald-100 bg-emerald-50 p-4 text-sm font-medium text-emerald-700">
          {successMessage}
        </div>
      )}

      {/* BRANCH SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Branches
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "—" : pagination.totalRecords}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <Building2 size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active Branches
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading
                  ? "—"
                  : branches.filter((branch) => branch.isActive).length}
              </h2>

              <p className="mt-1 text-[11px] text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <MapPin size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* CREATE BRANCH FORM */}
      {showForm && (
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
          <BranchForm
            submitting={submitting}
            onSubmit={handleCreateBranch}
            onCancel={() => setShowForm(false)}
          />
        </div>
      )}

      {/* EDIT BRANCH FORM */}
      {editingBranch && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Pencil size={18} className="text-amber-600" />
                <h3 className="text-lg font-bold text-slate-900">
                  Edit Branch
                </h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Branch ID: {editingBranch.branchId}
              </p>
            </div>

            <button
              type="button"
              onClick={closeEditForm}
              disabled={submitting}
              className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50 disabled:opacity-50"
            >
              <X size={18} />
            </button>
          </div>

          <form onSubmit={handleUpdateBranch}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
              {(
                [
                  ["branchName", "Branch Name"],
                  ["branchCode", "Branch Code"],
                  ["address", "Address"],
                  ["city", "City"],
                  ["state", "State"],
                  ["pincode", "PIN Code"],
                  ["contactNumber", "Contact Number"],
                ] as const
              ).map(([field, label]) => (
                <div key={field}>
                  <label className="mb-2 block text-xs font-semibold text-slate-600">
                    {label}
                  </label>

                  <input
                    type="text"
                    value={editData[field]}
                    onChange={(event) =>
                      setEditData((previous) => ({
                        ...previous,
                        [field]: event.target.value,
                      }))
                    }
                    required
                    disabled={submitting}
                    maxLength={
                      field === "branchName"
                        ? 100
                        : field === "branchCode"
                          ? 20
                          : field === "address"
                            ? 300
                            : undefined
                    }
                    className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#14243A] focus:ring-2 focus:ring-slate-100 disabled:bg-slate-50"
                  />
                </div>
              ))}
            </div>

            <div className="mt-6 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeEditForm}
                disabled={submitting}
                className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="submit"
                disabled={submitting}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203955] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Pencil size={17} />
                )}

                {submitting ? "Updating..." : "Update Branch"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* BRANCH LIST */}
      <BranchList
        branches={branches}
        loading={loading}
        actionLoading={actionLoading}
        pagination={pagination}
        onRefresh={() => fetchBranches()}
        onPageChange={(page) =>
          fetchBranches(page, pagination.limit)
        }
        onPageSizeChange={changePageSize}
        onView={handleViewBranch}
        onEdit={handleEditBranch}
        onStatusChange={handleStatusChange}
        onDelete={handleDeleteBranch}
      />

      {/* VIEW BRANCH MODAL */}
      {showDetails && selectedBranch && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <div className="flex items-center justify-between border-b border-slate-100 p-5">
              <div className="flex items-center gap-3">
                <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
                  <Building2 size={22} />
                </div>

                <div>
                  <h3 className="text-lg font-bold text-slate-900">
                    Branch Details
                  </h3>
                  <p className="text-xs text-slate-500">
                    {selectedBranch.branchId}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={closeDetails}
                className="rounded-lg border border-slate-200 p-2 text-slate-500 hover:bg-slate-50"
              >
                <X size={18} />
              </button>
            </div>

            <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2">
              {[
                ["Branch Name", selectedBranch.branchName],
                ["Branch Code", selectedBranch.branchCode],
                ["Branch ID", selectedBranch.branchId],
                ["Address", selectedBranch.address],
                ["City", selectedBranch.city],
                ["State", selectedBranch.state],
                ["PIN Code", selectedBranch.pincode],
                ["Contact Number", selectedBranch.contactNumber],
                [
                  "Status",
                  selectedBranch.isActive ? "Active" : "Inactive",
                ],
                [
                  "Created At",
                  new Date(selectedBranch.createdAt).toLocaleString("en-IN"),
                ],
                [
                  "Last Updated",
                  new Date(selectedBranch.updatedAt).toLocaleString("en-IN"),
                ],
              ].map(([label, value]) => (
                <div
                  key={label}
                  className="rounded-xl bg-slate-50 p-3"
                >
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-slate-400">
                    {label}
                  </p>

                  <p className="mt-1 break-words text-sm font-semibold text-slate-800">
                    {value}
                  </p>
                </div>
              ))}
            </div>

            <div className="flex flex-col-reverse gap-3 border-t border-slate-100 p-5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={closeDetails}
                className="rounded-xl border border-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"
              >
                Close
              </button>

              <button
                type="button"
                onClick={() => handleEditBranch(selectedBranch)}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#203955]"
              >
                <Pencil size={16} />
                Edit Branch
              </button>
            </div>
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <RefreshCw size={13} />
        Branch information is loaded directly from your database.
      </div>
    </div>
  );
}
