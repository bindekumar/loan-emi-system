
"use client";

import { useState } from "react";
import {
  Building2,
  Plus,
  X,
  RefreshCw,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useCenterViewModel } from "@/src/features/center/viewmodels/center.viewmodel";

import CenterForm from "@/src/features/center/components/center-form/center-form";
import CenterList from "@/src/features/center/components/center-list/center-list";
import CenterDetails from "@/src/features/center/components/center-details/center-details";

import type {
  CenterResponse,
  CreateCenterInput,
} from "@/src/features/center/types/center.types";

export default function CentersPage() {
  const {
    centers,
    villages,
    pagination,
    selectedCenter,
    loading,
    submitting,
    actionLoading,
    villagesLoading,
    error,
    successMessage,
    fetchCenters,
    createCenter,
    viewCenter,
    updateCenter,
    updateCenterStatus,
    deleteCenter,
    changePageSize,
    setSelectedCenter,
  } = useCenterViewModel();

  const [showForm, setShowForm] = useState(false);
  const [editingCenter, setEditingCenter] =
    useState<CenterResponse | null>(null);

  // Create Center
  const handleCreate = async (
    data: CreateCenterInput
  ): Promise<boolean> => {
    const success = await createCenter(data);

    if (success) {
      setShowForm(false);
      setEditingCenter(null);
    }

    return success;
  };

  // Update Center
  const handleUpdate = async (
    data: CreateCenterInput
  ): Promise<boolean> => {
    if (!editingCenter) {
      return false;
    }

    const success = await updateCenter(editingCenter._id, data);

    if (success) {
      setShowForm(false);
      setEditingCenter(null);
    }

    return success;
  };

  // Open Create Form
  const handleAddCenter = () => {
    setEditingCenter(null);
    setSelectedCenter(null);
    setShowForm(true);
  };

  // Open Edit Form
  const handleEditCenter = (center: CenterResponse) => {
    setEditingCenter(center);
    setSelectedCenter(null);
    setShowForm(true);
  };

  // View Center Details
  const handleViewCenter = async (center: CenterResponse) => {
    const details = await viewCenter(center);

    if (details) {
      setSelectedCenter(details);
    }
  };

  // Change Center Status
  const handleStatusChange = async (center: CenterResponse) => {
    await updateCenterStatus(center);
  };

  // Delete Center
  const handleDeleteCenter = async (center: CenterResponse) => {
    const confirmed = window.confirm(
      `Are you sure you want to delete "${center.centerName}"?`
    );

    if (!confirmed) {
      return;
    }

    await deleteCenter(center);
  };

  // Close Form
  const handleCancelForm = () => {
    setShowForm(false);
    setEditingCenter(null);
  };

  // Refresh List
  const handleRefresh = () => {
    void fetchCenters(1, pagination.limit);
  };

  return (
    <div className="space-y-6">

      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Building2 size={24} />
          </div>

          <div>
            <h1 className="text-2xl font-bold text-slate-900">
              Center Management
            </h1>

            <p className="mt-1 text-sm text-slate-500">
              Manage centers under registered villages.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <RefreshCw
              size={16}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={handleAddCenter}
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800"
          >
            <Plus size={18} />
            Add Center
          </button>
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <div className="flex items-start gap-3 rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* Success Message */}
      {successMessage && (
        <div className="flex items-start gap-3 rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-700">
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}

      {/* Summary Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Total Centers
          </p>

          <p className="mt-2 text-3xl font-bold text-slate-900">
            {pagination.totalRecords}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <p className="text-sm font-medium text-slate-500">
            Active Centers
          </p>

          <p className="mt-2 text-3xl font-bold text-green-700">
            {centers.filter((center) => center.isActive).length}
          </p>
        </div>
      </div>

      {/* Center List */}
      <div className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-200 px-5 py-4">
          <h2 className="font-semibold text-slate-900">
            All Centers
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View, edit, activate or deactivate center records.
          </p>
        </div>

        <div className="p-4">
          <CenterList
            centers={centers}
            loading={loading}
            actionLoading={actionLoading}
            pagination={pagination}
            onView={handleViewCenter}
            onEdit={handleEditCenter}
            onDelete={handleDeleteCenter}
            onToggleStatus={handleStatusChange}
            onPageChange={(page) => {
              void fetchCenters(page, pagination.limit);
            }}
            onPageSizeChange={changePageSize}
          />
        </div>
      </div>

      {/* Create / Edit Center Modal */}
      {showForm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/50 p-3 sm:p-6">
          <div className="my-auto w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">

            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
              <div>
                <h2 className="text-lg font-bold text-slate-900">
                  {editingCenter ? "Edit Center" : "Create Center"}
                </h2>

                <p className="mt-1 text-sm text-slate-500">
                  {editingCenter
                    ? "Update center information."
                    : "Create a new center under a village."}
                </p>
              </div>

              <button
                type="button"
                onClick={handleCancelForm}
                disabled={submitting}
                aria-label="Close form"
                className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
              >
                <X size={20} />
              </button>
            </div>

            {/* Modal Form */}
            <div className="p-5">
              <CenterForm
                villages={villages}
                villagesLoading={villagesLoading}
                submitting={submitting}
                initialData={
                  editingCenter
                    ? {
                        centerName: editingCenter.centerName,
                        villageId:
                          typeof editingCenter.village === "string"
                            ? editingCenter.village
                            : editingCenter.village._id,
                        address: editingCenter.address,
                        pincode: editingCenter.pincode,
                      }
                    : undefined
                }
                submitLabel={
                  editingCenter ? "Update Center" : "Create Center"
                }
                onSubmit={
                  editingCenter
                    ? handleUpdate
                    : handleCreate
                }
                onCancel={handleCancelForm}
              />
            </div>
          </div>
        </div>
      )}

      {/* Center Details */}
      {selectedCenter && !showForm && (
        <CenterDetails
          center={selectedCenter}
          onClose={() => setSelectedCenter(null)}
        />
      )}
    </div>
  );
}
