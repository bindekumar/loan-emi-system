
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Building2,
  Loader2,
} from "lucide-react";

import type {
  VillageResponse,
  VillagePagination,
} from "../../types/village.types";

interface VillageListProps {
  villages: VillageResponse[];
  pagination: VillagePagination;
  loading: boolean;
  actionLoading: boolean;
  onView: (village: VillageResponse) => void;
  onEdit: (village: VillageResponse) => void;
  onDelete: (village: VillageResponse) => void;
  onToggleStatus: (village: VillageResponse) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}

export default function VillageList({
  villages,
  pagination,
  loading,
  actionLoading,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  onPageSizeChange,
}: VillageListProps) {
  const getBranchName = (village: VillageResponse) => {
    if (typeof village.branch === "string") {
      return "Branch information unavailable";
    }

    return village.branch?.branchName ?? "—";
  };

  const getBranchCode = (village: VillageResponse) => {
    if (typeof village.branch === "string") {
      return "—";
    }

    return village.branch?.branchId ?? "—";
  };

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Village List
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Manage villages registered under your branches.
          </p>
        </div>

        <div className="text-sm text-slate-500">
          Total Records:{" "}
          <span className="font-semibold text-slate-900">
            {pagination.totalRecords}
          </span>
        </div>
      </div>

      <div className="overflow-x-auto">
        <table className="w-full min-w-[950px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
            <tr>
              <th className="px-5 py-4 font-semibold">Village ID</th>
              <th className="px-5 py-4 font-semibold">Village</th>
              <th className="px-5 py-4 font-semibold">Branch</th>
              <th className="px-5 py-4 font-semibold">PIN Code</th>
              <th className="px-5 py-4 font-semibold">Status</th>
              <th className="px-5 py-4 text-right font-semibold">Actions</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center">
                  <div className="flex items-center justify-center gap-2 text-slate-500">
                    <Loader2 size={19} className="animate-spin" />
                    Loading villages...
                  </div>
                </td>
              </tr>
            ) : villages.length === 0 ? (
              <tr>
                <td colSpan={6} className="px-5 py-14 text-center">
                  <div className="flex flex-col items-center">
                    <MapPin size={30} className="text-slate-300" />
                    <p className="mt-3 font-medium text-slate-700">
                      No villages found
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Create your first village to get started.
                    </p>
                  </div>
                </td>
              </tr>
            ) : (
              villages.map((village) => (
                <tr
                  key={village._id}
                  className="transition hover:bg-slate-50/70"
                >
                  <td className="px-5 py-4">
                    <span className="font-semibold text-blue-700">
                      {village.villageId || "—"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="font-medium text-slate-900">
                      {village.villageName}
                    </div>
                    <div className="mt-1 max-w-[220px] truncate text-xs text-slate-500">
                      {village.address || "Address unavailable"}
                    </div>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-start gap-2">
                      <Building2
                        size={16}
                        className="mt-0.5 shrink-0 text-slate-400"
                      />
                      <div>
                        <p className="font-medium text-slate-800">
                          {getBranchName(village)}
                        </p>
                        <p className="mt-1 text-xs text-slate-500">
                          {getBranchCode(village)}
                        </p>
                      </div>
                    </div>
                  </td>

                  <td className="px-5 py-4 font-medium text-slate-700">
                    {village.pincode || "—"}
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold ${
                        village.isActive === true
                          ? "bg-emerald-50 text-emerald-700"
                          : village.isActive === false
                            ? "bg-red-50 text-red-700"
                            : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {village.isActive === true
                        ? "Active"
                        : village.isActive === false
                          ? "Inactive"
                          : "Not Set"}
                    </span>
                  </td>

                  <td className="px-5 py-4">
                    <div className="flex items-center justify-end gap-1">
                      <button
                        type="button"
                        onClick={() => onView(village)}
                        disabled={actionLoading}
                        title="View Village Details"
                        aria-label="View Village Details"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
                      >
                        <Eye size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onEdit(village)}
                        disabled={actionLoading}
                        title="Edit Village"
                        aria-label="Edit Village"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
                      >
                        <Pencil size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onToggleStatus(village)}
                        disabled={actionLoading}
                        title={
                          village.isActive === true
                            ? "Deactivate Village"
                            : "Activate Village"
                        }
                        aria-label="Toggle Village Status"
                        className={`rounded-lg p-2 transition disabled:opacity-50 ${
                          village.isActive === true
                            ? "text-emerald-600 hover:bg-red-50 hover:text-red-600"
                            : "text-slate-500 hover:bg-emerald-50 hover:text-emerald-600"
                        }`}
                      >
                        <Power size={17} />
                      </button>

                      <button
                        type="button"
                        onClick={() => onDelete(village)}
                        disabled={actionLoading}
                        title="Delete Village"
                        aria-label="Delete Village"
                        className="rounded-lg p-2 text-slate-500 transition hover:bg-red-50 hover:text-red-600 disabled:opacity-50"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="flex items-center gap-2 text-sm text-slate-500">
          <span>Rows per page:</span>

          <select
            value={pagination.limit}
            onChange={(event) =>
              onPageSizeChange(Number(event.target.value))
            }
            disabled={loading}
            className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm text-slate-700 outline-none focus:border-blue-500"
          >
            <option value={5}>5</option>
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>

          <span className="ml-2">
            {pagination.totalRecords === 0
              ? "0 records"
              : `${(pagination.currentPage - 1) * pagination.limit + 1}-${Math.min(
                  pagination.currentPage * pagination.limit,
                  pagination.totalRecords
                )} of ${pagination.totalRecords}`}
          </span>
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <button
            type="button"
            onClick={() => onPageChange(pagination.currentPage - 1)}
            disabled={!pagination.hasPreviousPage || loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft size={16} />
            Previous
          </button>

          <span className="text-sm font-medium text-slate-600">
            {pagination.currentPage} / {Math.max(pagination.totalPages, 1)}
          </span>

          <button
            type="button"
            onClick={() => onPageChange(pagination.currentPage + 1)}
            disabled={!pagination.hasNextPage || loading}
            className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
            <ChevronRight size={16} />
          </button>
        </div>
      </div>
    </div>
  );
}
