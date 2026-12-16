
"use client";

import { useState } from "react";
import {
  MapPin,
  Plus,
  X,
  RefreshCw,
  Pencil,
  Loader2,
  Building2,
} from "lucide-react";

import { useVillageViewModel } from "@/src/features/village/viewmodels/village.viewmodel";

import VillageForm from "@/src/features/village/components/village-form/village-form";
import VillageList from "@/src/features/village/components/village-list/village-list";
import VillageDetails from "@/src/features/village/components/village-details/village-details";

import type { VillageResponse } from "@/src/features/village/types/village.types";
import type { CreateVillageInput } from "@/src/features/village/validations/village.validation";

const emptyEditForm: CreateVillageInput = {
  villageName: "",
  branchId: "",
  address: "",
  pincode: "",
};

export default function VillagesPage() {
  const {
    villages,
    branches,
    pagination,
    selectedVillage,
    loading,
    submitting,
    actionLoading,
    branchesLoading,
    error,
    successMessage,
    fetchVillages,
    createVillage,
    viewVillage,
    updateVillage,
    updateVillageStatus,
    deleteVillage,
    changePageSize,
    setSelectedVillage,
  } = useVillageViewModel();

  const [showForm, setShowForm] = useState(false);

  const [editingVillage, setEditingVillage] =
    useState<VillageResponse | null>(null);

  const [editData, setEditData] =
    useState<CreateVillageInput>(emptyEditForm);

  const [showDetails, setShowDetails] = useState(false);

  // CREATE VILLAGE
  async function handleCreateVillage(data: CreateVillageInput) {
    const success = await createVillage(data);

    if (success) {
      setShowForm(false);
    }

    return success;
  }

  // VIEW VILLAGE
  async function handleViewVillage(village: VillageResponse) {
    const result = await viewVillage(village._id);

    if (result) {
      setShowDetails(true);
    }
  }

  // OPEN EDIT FORM
  function handleEditVillage(village: VillageResponse) {
    setEditingVillage(village);
    setShowForm(false);
    setShowDetails(false);

    setEditData({
      villageName: village.villageName,
      branchId:
        typeof village.branch === "string"
          ? village.branch
          : village.branch?._id ?? "",
      address: village.address,
      pincode: village.pincode,
    });
  }

  // UPDATE VILLAGE
  async function handleUpdateVillage(
    event: React.FormEvent<HTMLFormElement>
  ) {
    event.preventDefault();

    if (!editingVillage) return;

    const success = await updateVillage(
      editingVillage._id,
      editData
    );

    if (success) {
      setEditingVillage(null);
      setEditData(emptyEditForm);
    }
  }

  // ACTIVATE / DEACTIVATE
  async function handleStatusChange(village: VillageResponse) {
    await updateVillageStatus(
      village._id,
      !village.isActive
    );
  }

  // DELETE VILLAGE
  async function handleDeleteVillage(village: VillageResponse) {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${village.villageName}"? This action cannot be undone.`
    );

    if (!confirmed) return;

    await deleteVillage(village._id);
  }

  // CLOSE DETAILS
  function closeDetails() {
    setShowDetails(false);
    setSelectedVillage(null);
  }

  // CLOSE EDIT FORM
  function closeEditForm() {
    setEditingVillage(null);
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
            <span className="text-[#14243A]">Villages</span>
          </div>

          <h1 className="mt-3 text-2xl font-bold tracking-tight text-slate-900">
            Village Management
          </h1>

          <p className="mt-1 text-sm text-slate-500">
            Create and manage villages under your branches.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setShowForm((previous) => !previous);
            setEditingVillage(null);
          }}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-[#203955]"
        >
          {showForm ? <X size={18} /> : <Plus size={18} />}
          {showForm ? "Close Form" : "Create New Village"}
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

      {/* VILLAGE SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Total Villages
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading ? "—" : pagination.totalRecords}
              </h2>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-700">
              <MapPin size={23} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-slate-500">
                Active Villages
              </p>

              <h2 className="mt-2 text-3xl font-bold text-slate-900">
                {loading
                  ? "—"
                  : villages.filter((village) => village.isActive).length}
              </h2>

              <p className="mt-1 text-[11px] text-slate-400">
                On current page
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-700">
              <Building2 size={23} />
            </div>
          </div>
        </div>
      </div>

      {/* CREATE VILLAGE FORM */}
      {showForm && (
        <VillageForm
          branches={branches}
          branchesLoading={branchesLoading}
          submitting={submitting}
          onSubmit={handleCreateVillage}
          onCancel={() => setShowForm(false)}
        />
      )}

      {/* EDIT VILLAGE FORM */}
      {editingVillage && (
        <div className="rounded-2xl border border-amber-200 bg-white p-5 shadow-sm sm:p-7">
          <div className="mb-6 flex items-center justify-between gap-3">
            <div>
              <div className="flex items-center gap-2">
                <Pencil size={18} className="text-amber-600" />

                <h3 className="text-lg font-bold text-slate-900">
                  Edit Village
                </h3>
              </div>

              <p className="mt-1 text-xs text-slate-500">
                Village ID: {editingVillage.villageId}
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

          <form onSubmit={handleUpdateVillage}>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

              {/* VILLAGE NAME */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Village Name
                </label>

                <input
                  type="text"
                  value={editData.villageName}
                  onChange={(event) =>
                    setEditData((previous) => ({
                      ...previous,
                      villageName: event.target.value,
                    }))
                  }
                  required
                  maxLength={100}
                  disabled={submitting}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#14243A] focus:ring-2 focus:ring-slate-100"
                />
              </div>

              {/* BRANCH */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Select Branch
                </label>

                <select
                  value={editData.branchId}
                  onChange={(event) =>
                    setEditData((previous) => ({
                      ...previous,
                      branchId: event.target.value,
                    }))
                  }
                  required
                  disabled={submitting || branchesLoading}
                  className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm outline-none focus:border-[#14243A] focus:ring-2 focus:ring-slate-100"
                >
                  <option value="">Choose Branch</option>

                  {branches
                    .filter(
                      (branch) =>
                        branch.isActive ||
                        branch._id === editData.branchId
                    )
                    .map((branch) => (
                      <option key={branch._id} value={branch._id}>
                        {branch.branchId} - {branch.branchName}
                      </option>
                    ))}
                </select>
              </div>

              {/* ADDRESS */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  Village Address
                </label>

                <textarea
                  value={editData.address}
                  onChange={(event) =>
                    setEditData((previous) => ({
                      ...previous,
                      address: event.target.value,
                    }))
                  }
                  required
                  maxLength={300}
                  rows={3}
                  disabled={submitting}
                  className="w-full resize-y rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#14243A] focus:ring-2 focus:ring-slate-100"
                />
              </div>

              {/* PIN CODE */}
              <div>
                <label className="mb-2 block text-xs font-semibold text-slate-600">
                  PIN Code
                </label>

                <input
                  type="text"
                  inputMode="numeric"
                  value={editData.pincode}
                  onChange={(event) =>
                    setEditData((previous) => ({
                      ...previous,
                      pincode: event.target.value
                        .replace(/\D/g, "")
                        .slice(0, 6),
                    }))
                  }
                  required
                  maxLength={6}
                  disabled={submitting}
                  className="w-full rounded-xl border border-slate-200 px-4 py-3 text-sm outline-none focus:border-[#14243A] focus:ring-2 focus:ring-slate-100"
                />
              </div>
            </div>

            {/* ACTIONS */}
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
                disabled={submitting || branchesLoading}
                className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-5 py-3 text-sm font-semibold text-white transition hover:bg-[#203955] disabled:opacity-50"
              >
                {submitting ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Pencil size={17} />
                )}

                {submitting ? "Updating..." : "Update Village"}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* VILLAGE LIST */}
      <VillageList
        villages={villages}
        loading={loading}
        actionLoading={actionLoading}
        pagination={pagination}
        onView={handleViewVillage}
        onEdit={handleEditVillage}
        onToggleStatus={handleStatusChange}
        onDelete={handleDeleteVillage}
        onPageChange={(page) =>
          fetchVillages(page, pagination.limit)
        }
        onPageSizeChange={changePageSize}
      />

      {/* VIEW VILLAGE MODAL */}
      {showDetails && selectedVillage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-4 backdrop-blur-sm">
          <div className="max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-2xl bg-white shadow-2xl">
            <VillageDetails
              village={selectedVillage}
              onClose={closeDetails}
            />
          </div>
        </div>
      )}

      {/* FOOTER */}
      <div className="flex items-center gap-2 text-xs text-slate-400">
        <RefreshCw size={13} />
        Village information is loaded directly from your database.
      </div>
    </div>
  );
}
