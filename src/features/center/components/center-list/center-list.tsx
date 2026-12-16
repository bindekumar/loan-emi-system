
"use client";

import {
  Building2,
  Eye,
  Pencil,
  Trash2,
  Power,
  ChevronLeft,
  ChevronRight,
  RefreshCw,
  MapPin,
} from "lucide-react";

import type {
  CenterResponse,
} from "../../types/center.types";

interface CenterListProps {
  centers: CenterResponse[];
  pagination: {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  loading: boolean;
  actionLoading: string | null;
  onView: (center: CenterResponse) => void;
  onEdit: (center: CenterResponse) => void;
  onDelete: (center: CenterResponse) => void;
  onToggleStatus: (center: CenterResponse) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}

export default function CenterList({
  centers,
  pagination,
  loading,
  actionLoading,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  onPageSizeChange,
}: CenterListProps) {
  const getVillageName = (center: CenterResponse) => {
    return typeof center.village === "object"
      ? center.village?.villageName || "—"
      : "—";
  };

  const getBranchName = (center: CenterResponse) => {
    return typeof center.village === "object"
      ? center.village?.branch?.branchName || "—"
      : "—";
  };

  if (loading) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center rounded-2xl border border-slate-200 bg-white">
        <RefreshCw className="mb-3 animate-spin text-blue-600" size={28} />
        <p className="text-sm font-medium text-slate-500">
          Loading centers...
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-2 border-b border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 className="flex items-center gap-2 text-base font-bold text-slate-900">
            <Building2 size={19} className="text-blue-700" />
            Center List
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Manage all registered centers
          </p>
        </div>

        <span className="text-sm font-semibold text-slate-600">
          Total: {pagination.totalRecords}
        </span>
      </div>

      {centers.length === 0 ? (
        <div className="flex min-h-64 flex-col items-center justify-center px-5 text-center">
          <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400">
            <Building2 size={27} />
          </div>

          <h3 className="text-sm font-bold text-slate-800">
            No Centers Found
          </h3>

          <p className="mt-1 max-w-sm text-xs text-slate-500">
            No centers are available yet. Create your first center to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[1050px] text-left">
              <thead className="bg-slate-50">
                <tr className="border-b border-slate-100">
                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Center ID
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Center Name
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Village
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Branch
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    PIN Code
                  </th>

                  <th className="px-5 py-4 text-xs font-bold uppercase tracking-wide text-slate-500">
                    Status
                  </th>

                  <th className="px-5 py-4 text-center text-xs font-bold uppercase tracking-wide text-slate-500">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {centers.map((center) => {
                  const busy = actionLoading === center._id;

                  return (
                    <tr
                      key={center._id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-5 py-4">
                        <span className="rounded-lg bg-blue-50 px-2.5 py-1.5 text-xs font-bold text-blue-700">
                          {center.centerId || "—"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2.5">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-slate-100 text-slate-600">
                            <Building2 size={17} />
                          </div>

                          <span className="text-sm font-semibold text-slate-800">
                            {center.centerName}
                          </span>
                        </div>
                      </td>

                      <td className="px-5 py-4">
                        <span className="text-sm font-medium text-slate-700">
                          {getVillageName(center)}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <span className="inline-flex items-center gap-1.5 text-sm text-slate-600">
                          <MapPin size={14} />
                          {getBranchName(center)}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-sm text-slate-600">
                        {center.pincode || "—"}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-semibold ${
                            center.isActive
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {center.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            title="View Details"
                            onClick={() => onView(center)}
                            disabled={busy}
                            className="rounded-lg p-2 text-blue-700 transition hover:bg-blue-50 disabled:opacity-40"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit Center"
                            onClick={() => onEdit(center)}
                            disabled={busy}
                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 disabled:opacity-40"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title={center.isActive ? "Deactivate Center" : "Activate Center"}
                            onClick={() => onToggleStatus(center)}
                            disabled={busy}
                            className={`rounded-lg p-2 transition disabled:opacity-40 ${
                              center.isActive
                                ? "text-orange-600 hover:bg-orange-50"
                                : "text-emerald-600 hover:bg-emerald-50"
                            }`}
                          >
                            <Power size={17} />
                          </button>

                          <button
                            type="button"
                            title="Delete Center"
                            onClick={() => onDelete(center)}
                            disabled={busy}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:opacity-40"
                          >
                            <Trash2 size={17} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
            <div className="flex items-center gap-2 text-xs text-slate-500">
              <span>Rows per page:</span>

              <select
                value={pagination.limit}
                onChange={(event) =>
                  onPageSizeChange(Number(event.target.value))
                }
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-xs font-semibold text-slate-700 outline-none focus:border-blue-500"
              >
                {[10, 20, 50, 100].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>

              <span>
                Showing {centers.length} of {pagination.totalRecords}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-xs font-medium text-slate-500">
                Page {pagination.currentPage} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() =>
                    onPageChange(pagination.currentPage - 1)
                  }
                  disabled={!pagination.hasPreviousPage}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={17} />
                </button>

                <button
                  type="button"
                  onClick={() =>
                    onPageChange(pagination.currentPage + 1)
                  }
                  disabled={!pagination.hasNextPage}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={17} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
