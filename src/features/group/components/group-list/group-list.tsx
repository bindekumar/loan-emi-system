
"use client";

import {
  Eye,
  Pencil,
  Trash2,
  Power,
  Users,
  ChevronLeft,
  ChevronRight,
  Loader2,
  Layers3,
} from "lucide-react";

import type { GroupResponse } from "../../types/group.types";

interface GroupListProps {
  groups: GroupResponse[];
  loading: boolean;
  actionLoading: string | null;
  pagination: {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
  onView: (group: GroupResponse) => void;
  onEdit: (group: GroupResponse) => void;
  onDelete: (group: GroupResponse) => void;
  onToggleStatus: (group: GroupResponse) => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
}

function getCenterName(group: GroupResponse): string {
  if (typeof group.center === "string") {
    return "Center information unavailable";
  }

  return group.center?.centerName || "N/A";
}

export default function GroupList({
  groups,
  loading,
  actionLoading,
  pagination,
  onView,
  onEdit,
  onDelete,
  onToggleStatus,
  onPageChange,
  onPageSizeChange,
}: GroupListProps) {
  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-2 border-b border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Group Management
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Total Groups: {pagination.totalRecords}
          </p>
        </div>

        <div className="flex items-center gap-2 text-sm text-slate-500">
          <Layers3 size={18} />
          Maximum 5 groups per center
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-52 items-center justify-center gap-2 text-sm text-slate-500">
          <Loader2 size={20} className="animate-spin" />
          Loading groups...
        </div>
      ) : groups.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center px-4 text-center">
          <div className="mb-3 rounded-full bg-slate-100 p-4">
            <Users size={28} className="text-slate-400" />
          </div>

          <h3 className="font-semibold text-slate-800">
            No Groups Found
          </h3>

          <p className="mt-1 text-sm text-slate-500">
            Create your first group to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="overflow-x-auto">
            <table className="w-full min-w-[950px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                <tr>
                  <th className="px-5 py-4 font-semibold">Group ID</th>
                  <th className="px-5 py-4 font-semibold">Group Name</th>
                  <th className="px-5 py-4 font-semibold">Center</th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Group No.
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Members
                  </th>
                  <th className="px-5 py-4 text-center font-semibold">
                    Status
                  </th>
                  <th className="px-5 py-4 text-right font-semibold">
                    Actions
                  </th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {groups.map((group) => {
                  const busy = actionLoading === group._id;

                  return (
                    <tr
                      key={group._id}
                      className="transition hover:bg-slate-50"
                    >
                      <td className="px-5 py-4 font-semibold text-blue-700">
                        {group.groupId}
                      </td>

                      <td className="px-5 py-4 font-medium text-slate-800">
                        {group.groupName}
                      </td>

                      <td className="px-5 py-4 text-slate-600">
                        {getCenterName(group)}
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span className="rounded-lg bg-slate-100 px-3 py-1 font-semibold text-slate-700">
                          {group.groupNumber}
                        </span>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <div className="inline-flex items-center gap-1.5">
                          <Users size={15} className="text-slate-400" />
                          <span className="font-medium text-slate-700">
                            {group.memberCount}/10
                          </span>
                        </div>

                        <div className="mx-auto mt-1 h-1.5 w-16 overflow-hidden rounded-full bg-slate-100">
                          <div
                            className="h-full rounded-full bg-blue-500"
                            style={{
                              width: `${Math.min(
                                100,
                                Math.max(0, (group.memberCount / 10) * 100)
                              )}%`,
                            }}
                          />
                        </div>
                      </td>

                      <td className="px-5 py-4 text-center">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                            group.isActive
                              ? "bg-green-50 text-green-700"
                              : "bg-red-50 text-red-700"
                          }`}
                        >
                          {group.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            type="button"
                            title="View Group"
                            aria-label={`View ${group.groupName}`}
                            disabled={busy}
                            onClick={() => onView(group)}
                            className="rounded-lg p-2 text-blue-600 transition hover:bg-blue-50 disabled:opacity-50"
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Edit Group"
                            aria-label={`Edit ${group.groupName}`}
                            disabled={busy}
                            onClick={() => onEdit(group)}
                            className="rounded-lg p-2 text-amber-600 transition hover:bg-amber-50 disabled:opacity-50"
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title={group.isActive ? "Deactivate" : "Activate"}
                            aria-label={`${
                              group.isActive ? "Deactivate" : "Activate"
                            } ${group.groupName}`}
                            disabled={busy}
                            onClick={() => onToggleStatus(group)}
                            className="rounded-lg p-2 text-slate-600 transition hover:bg-slate-100 disabled:opacity-50"
                          >
                            {busy ? (
                              <Loader2 size={17} className="animate-spin" />
                            ) : (
                              <Power size={17} />
                            )}
                          </button>

                          <button
                            type="button"
                            title="Delete Group"
                            aria-label={`Delete ${group.groupName}`}
                            disabled={busy || group.memberCount > 0}
                            onClick={() => onDelete(group)}
                            className="rounded-lg p-2 text-red-600 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-30"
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

          <div className="flex flex-col gap-4 border-t border-slate-200 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3 text-sm text-slate-500">
              <span>
                Showing {groups.length} of {pagination.totalRecords}
              </span>

              <select
                value={pagination.limit}
                onChange={(event) =>
                  onPageSizeChange(Number(event.target.value))
                }
                className="rounded-lg border border-slate-200 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500"
                aria-label="Rows per page"
              >
                <option value={10}>10 / page</option>
                <option value={20}>20 / page</option>
                <option value={50}>50 / page</option>
                <option value={100}>100 / page</option>
              </select>
            </div>

            <div className="flex items-center justify-between gap-3 sm:justify-end">
              <span className="text-sm text-slate-500">
                Page {pagination.currentPage} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <div className="flex gap-2">
                <button
                  type="button"
                  disabled={!pagination.hasPreviousPage}
                  onClick={() => onPageChange(pagination.currentPage - 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Previous page"
                >
                  <ChevronLeft size={18} />
                </button>

                <button
                  type="button"
                  disabled={!pagination.hasNextPage}
                  onClick={() => onPageChange(pagination.currentPage + 1)}
                  className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
                  aria-label="Next page"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
