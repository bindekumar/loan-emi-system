
"use client";

import {
  Building2,
  MapPin,
  Phone,
  RefreshCw,
  Eye,
  Pencil,
  Trash2,
  Power,
  ChevronLeft,
  ChevronRight,
} from "lucide-react";

import type { BranchResponse } from "../../types/branch.types";

interface BranchPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface BranchListProps {
  branches: BranchResponse[];
  loading: boolean;
  actionLoading: boolean;
  pagination: BranchPagination;
  onRefresh: () => void;
  onPageChange: (page: number) => void;
  onPageSizeChange: (limit: number) => void;
  onView: (id: string) => void;
  onEdit: (branch: BranchResponse) => void;
  onStatusChange: (id: string, isActive: boolean) => void;
  onDelete: (id: string, branchName: string) => void;
}

export default function BranchList({
  branches,
  loading,
  actionLoading,
  pagination,
  onRefresh,
  onPageChange,
  onPageSizeChange,
  onView,
  onEdit,
  onStatusChange,
  onDelete,
}: BranchListProps) {
  const ActionButtons = ({ branch }: { branch: BranchResponse }) => (
    <div className="flex items-center gap-1.5">
      <button
        type="button"
        title="View branch"
        onClick={() => onView(branch._id)}
        disabled={actionLoading}
        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-blue-200 hover:bg-blue-50 hover:text-blue-600 disabled:opacity-50"
      >
        <Eye size={15} />
      </button>

      <button
        type="button"
        title="Edit branch"
        onClick={() => onEdit(branch)}
        disabled={actionLoading}
        className="rounded-lg border border-slate-200 p-2 text-slate-600 transition hover:border-amber-200 hover:bg-amber-50 hover:text-amber-600 disabled:opacity-50"
      >
        <Pencil size={15} />
      </button>

      <button
        type="button"
        title={branch.isActive ? "Deactivate branch" : "Activate branch"}
        onClick={() => onStatusChange(branch._id, !branch.isActive)}
        disabled={actionLoading}
        className={`rounded-lg border border-slate-200 p-2 transition disabled:opacity-50 ${
          branch.isActive
            ? "text-emerald-600 hover:border-red-200 hover:bg-red-50 hover:text-red-600"
            : "text-red-600 hover:border-emerald-200 hover:bg-emerald-50 hover:text-emerald-600"
        }`}
      >
        <Power size={15} />
      </button>

      <button
        type="button"
        title="Delete branch"
        onClick={() => onDelete(branch._id, branch.branchName)}
        disabled={actionLoading}
        className="rounded-lg border border-slate-200 p-2 text-red-500 transition hover:border-red-200 hover:bg-red-50 disabled:opacity-50"
      >
        <Trash2 size={15} />
      </button>
    </div>
  );

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex flex-col gap-3 border-b border-slate-100 p-5 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-base font-bold text-slate-900">
            All Branches
          </h3>
          <p className="mt-1 text-xs text-slate-500">
            Manage your registered finance branches.
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          disabled={loading || actionLoading}
          className="flex items-center justify-center gap-2 self-start rounded-xl border border-slate-200 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-50 sm:self-auto"
        >
          <RefreshCw
            size={15}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex min-h-48 items-center justify-center">
          <div className="text-center">
            <RefreshCw
              size={24}
              className="mx-auto animate-spin text-slate-400"
            />
            <p className="mt-3 text-sm text-slate-500">
              Loading branches...
            </p>
          </div>
        </div>
      ) : branches.length === 0 ? (
        <div className="flex min-h-56 flex-col items-center justify-center px-5 text-center">
          <div className="rounded-2xl bg-slate-100 p-4 text-slate-500">
            <Building2 size={28} />
          </div>
          <h4 className="mt-4 text-sm font-bold text-slate-800">
            No branches found
          </h4>
          <p className="mt-1 text-xs text-slate-500">
            Create your first branch to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="hidden overflow-x-auto md:block">
            <table className="w-full text-left">
              <thead className="bg-slate-50">
                <tr className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                  <th className="px-5 py-4">Branch</th>
                  <th className="px-5 py-4">Branch ID</th>
                  <th className="px-5 py-4">Location</th>
                  <th className="px-5 py-4">Contact</th>
                  <th className="px-5 py-4">Status</th>
                  <th className="px-5 py-4">Actions</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-slate-100">
                {branches.map((branch) => (
                  <tr
                    key={branch._id}
                    className="transition hover:bg-slate-50/70"
                  >
                    <td className="px-5 py-4">
                      <p className="text-sm font-semibold text-slate-800">
                        {branch.branchName}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        {branch.branchCode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <span className="rounded-lg bg-slate-100 px-2.5 py-1.5 font-mono text-xs font-semibold text-slate-700">
                        {branch.branchId}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <p className="text-xs font-medium text-slate-700">
                        {branch.city}, {branch.state}
                      </p>
                      <p className="mt-1 text-xs text-slate-400">
                        PIN: {branch.pincode}
                      </p>
                    </td>

                    <td className="px-5 py-4">
                      <div className="flex items-center gap-2 text-xs text-slate-600">
                        <Phone size={13} />
                        {branch.contactNumber}
                      </div>
                    </td>

                    <td className="px-5 py-4">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${
                          branch.isActive
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-red-50 text-red-600"
                        }`}
                      >
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            branch.isActive
                              ? "bg-emerald-500"
                              : "bg-red-500"
                          }`}
                        />
                        {branch.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td className="px-5 py-4">
                      <ActionButtons branch={branch} />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="space-y-3 p-4 md:hidden">
            {branches.map((branch) => (
              <div
                key={branch._id}
                className="rounded-xl border border-slate-200 p-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <div className="rounded-xl bg-slate-100 p-2.5 text-slate-600">
                      <Building2 size={19} />
                    </div>

                    <div className="min-w-0">
                      <h4 className="truncate text-sm font-bold text-slate-800">
                        {branch.branchName}
                      </h4>
                      <p className="mt-1 text-xs text-slate-400">
                        {branch.branchCode}
                      </p>
                    </div>
                  </div>

                  <span
                    className={`shrink-0 rounded-full px-2 py-1 text-[10px] font-semibold ${
                      branch.isActive
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-red-50 text-red-600"
                    }`}
                  >
                    {branch.isActive ? "Active" : "Inactive"}
                  </span>
                </div>

                <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                  <p className="font-mono text-xs font-semibold text-slate-600">
                    {branch.branchId}
                  </p>

                  <div className="flex items-start gap-2 text-xs text-slate-500">
                    <MapPin size={14} className="mt-0.5 shrink-0" />
                    <span>
                      {branch.address}, {branch.city}, {branch.state} -{" "}
                      {branch.pincode}
                    </span>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-slate-500">
                    <Phone size={14} />
                    {branch.contactNumber}
                  </div>

                  <div className="flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
                    <span className="text-xs font-semibold text-slate-500">
                      Branch Actions
                    </span>
                    <ActionButtons branch={branch} />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex flex-col gap-4 border-t border-slate-100 px-5 py-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-3">
              <p className="text-xs text-slate-500">
                Showing{" "}
                <span className="font-semibold text-slate-800">
                  {pagination.totalRecords === 0
                    ? 0
                    : (pagination.currentPage - 1) * pagination.limit + 1}
                </span>
                {" "}to{" "}
                <span className="font-semibold text-slate-800">
                  {Math.min(
                    pagination.currentPage * pagination.limit,
                    pagination.totalRecords
                  )}
                </span>
                {" "}of{" "}
                <span className="font-semibold text-slate-800">
                  {pagination.totalRecords}
                </span>
                {" "}branches
              </p>

              <select
                value={pagination.limit}
                onChange={(event) =>
                  onPageSizeChange(Number(event.target.value))
                }
                disabled={loading || actionLoading}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2 text-xs font-medium text-slate-700 outline-none focus:border-slate-400 disabled:opacity-50"
              >
                <option value={10}>10 per page</option>
                <option value={20}>20 per page</option>
                <option value={50}>50 per page</option>
              </select>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onPageChange(pagination.currentPage - 1)}
                disabled={
                  !pagination.hasPreviousPage || loading || actionLoading
                }
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft size={15} />
                Previous
              </button>

              <span className="min-w-20 text-center text-xs font-semibold text-slate-600">
                Page {pagination.currentPage} of{" "}
                {Math.max(1, pagination.totalPages)}
              </span>

              <button
                type="button"
                onClick={() => onPageChange(pagination.currentPage + 1)}
                disabled={
                  !pagination.hasNextPage || loading || actionLoading
                }
                className="flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-2 text-xs font-semibold text-slate-600 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Next
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
