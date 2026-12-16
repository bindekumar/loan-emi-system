
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  RefreshCw,
  Eye,
  ChevronLeft,
  ChevronRight,
  Users,
  Loader2,
  Search,
  X,
} from "lucide-react";

import type {
  KYCListResponse,
  KYCResponse,
} from "../../types/kyc.types";

interface KYCListProps {
  refreshKey?: number;
  onView?: (member: KYCResponse) => void;
}

type KYCFilter = "all" | "pending" | "verified" | "rejected";

export default function KYCList({
  refreshKey = 0,
  onView,
}: KYCListProps) {
  const [members, setMembers] = useState<KYCResponse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [currentPage, setCurrentPage] = useState(1);
  const [limit, setLimit] = useState(10);

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<KYCFilter>("all");

  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const fetchMembers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const params = new URLSearchParams({
        page: String(currentPage),
        limit: String(limit),
      });

      const response = await fetch(
        `/api/admin/kyc?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result: KYCListResponse & {
        message?: string;
      } = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch Members."
        );
      }

      setMembers(
        Array.isArray(result.members) ? result.members : []
      );

      setPagination(result.pagination);
    } catch (err) {
      setMembers([]);

      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  }, [currentPage, limit]);

  useEffect(() => {
    fetchMembers();
  }, [fetchMembers, refreshKey]);

  const getStatusStyle = (status: KYCResponse["kycStatus"]) => {
    switch (status) {
      case "verified":
        return "bg-green-100 text-green-700";

      case "rejected":
        return "bg-red-100 text-red-700";

      default:
        return "bg-amber-100 text-amber-700";
    }
  };

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "N/A";
    }

    return parsedDate.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const normalizedSearch = search.trim().toLowerCase();

  const filteredMembers = members.filter((member) => {
    const matchesSearch =
      !normalizedSearch ||
      member.fullName.toLowerCase().includes(normalizedSearch) ||
      member.memberId.toLowerCase().includes(normalizedSearch) ||
      member.mobile.includes(normalizedSearch) ||
      (member.center?.centerName || "")
        .toLowerCase()
        .includes(normalizedSearch) ||
      (member.group?.groupName || "")
        .toLowerCase()
        .includes(normalizedSearch);

    const matchesStatus =
      statusFilter === "all" ||
      member.kycStatus === statusFilter;

    return matchesSearch && matchesStatus;
  });

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("all");
  };

  const hasFilters = search.trim() !== "" || statusFilter !== "all";

  return (
    <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">

      {/* HEADER */}
      <div className="flex flex-col justify-between gap-3 border-b border-slate-200 p-4 sm:flex-row sm:items-center sm:px-6">
        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
            <Users size={20} className="text-blue-600" />
            Registered Members
          </h2>

          <p className="mt-1 text-sm text-slate-500">
            View and manage registered Member KYC records.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchMembers}
          disabled={loading}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
        >
          <RefreshCw
            size={16}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-2 gap-3 border-b border-slate-200 bg-slate-50 p-4 sm:grid-cols-3 sm:px-6">
        <div>
          <p className="text-xs text-slate-500">Total Members</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {pagination.totalRecords}
          </p>
        </div>

        <div>
          <p className="text-xs text-slate-500">Current Page</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {pagination.currentPage}
          </p>
        </div>

        <div className="col-span-2 sm:col-span-1">
          <p className="text-xs text-slate-500">Total Pages</p>
          <p className="mt-1 text-xl font-bold text-slate-900">
            {pagination.totalPages}
          </p>
        </div>
      </div>

      {/* FILTERS */}
      <div className="grid grid-cols-1 gap-3 border-b border-slate-200 p-4 sm:grid-cols-[1fr_200px_auto] sm:px-6">

        <div className="relative">
          <Search
            size={17}
            className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
          />

          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search name, Member ID, mobile..."
            className="w-full rounded-lg border border-slate-300 py-2.5 pl-10 pr-3 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) =>
            setStatusFilter(e.target.value as KYCFilter)
          }
          className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500"
        >
          <option value="all">All KYC Status</option>
          <option value="pending">Pending</option>
          <option value="verified">Verified</option>
          <option value="rejected">Rejected</option>
        </select>

        <button
          type="button"
          onClick={clearFilters}
          disabled={!hasFilters}
          className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
        >
          <X size={16} />
          Clear
        </button>
      </div>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="m-4 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          {error}
        </div>
      )}

      {/* TABLE */}
      <div className="overflow-x-auto">
        <table className="w-full min-w-[900px] text-left text-sm">
          <thead className="bg-slate-50 text-xs uppercase text-slate-500">
            <tr>
              <th className="px-5 py-4">Member</th>
              <th className="px-5 py-4">Mobile</th>
              <th className="px-5 py-4">Center</th>
              <th className="px-5 py-4">Group</th>
              <th className="px-5 py-4">KYC Status</th>
              <th className="px-5 py-4">Registered</th>
              <th className="px-5 py-4 text-center">Action</th>
            </tr>
          </thead>

          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <div className="flex items-center justify-center gap-2 text-slate-500">
                    <Loader2 size={20} className="animate-spin" />
                    Loading Members...
                  </div>
                </td>
              </tr>
            ) : filteredMembers.length === 0 ? (
              <tr>
                <td colSpan={7} className="px-5 py-14 text-center">
                  <Users
                    size={32}
                    className="mx-auto mb-2 text-slate-300"
                  />

                  <p className="font-medium text-slate-700">
                    {hasFilters
                      ? "No Matching Members"
                      : "No Members Found"}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {hasFilters
                      ? "Try changing your search or filters."
                      : "Registered Members will appear here."}
                  </p>
                </td>
              </tr>
            ) : (
              filteredMembers.map((member) => (
                <tr
                  key={member._id}
                  className="transition hover:bg-slate-50"
                >
                  <td className="px-5 py-4">
                    <p className="font-semibold text-slate-900">
                      {member.fullName}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {member.memberId}
                    </p>
                  </td>

                  <td className="px-5 py-4 text-slate-700">
                    {member.mobile}
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {member.center?.centerName || "N/A"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {member.center?.centerId || ""}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <p className="font-medium text-slate-800">
                      {member.group?.groupName || "N/A"}
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      {member.group?.groupId || ""}
                    </p>
                  </td>

                  <td className="px-5 py-4">
                    <span
                      className={`inline-flex rounded-full px-3 py-1 text-xs font-semibold capitalize ${getStatusStyle(
                        member.kycStatus
                      )}`}
                    >
                      {member.kycStatus}
                    </span>
                  </td>

                  <td className="px-5 py-4 text-slate-600">
                    {formatDate(member.createdAt)}
                  </td>

                  <td className="px-5 py-4 text-center">
                    <button
                      type="button"
                      onClick={() => onView?.(member)}
                      disabled={!onView}
                      title="View Member Details"
                      className="inline-flex items-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-medium text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Eye size={15} />
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* PAGINATION */}
      <div className="flex flex-col justify-between gap-4 border-t border-slate-200 p-4 sm:flex-row sm:items-center sm:px-6">
        <div className="flex flex-wrap items-center gap-2 text-sm text-slate-500">
          <span>Rows per page:</span>

          <select
            value={limit}
            onChange={(e) => {
              setLimit(Number(e.target.value));
              setCurrentPage(1);
            }}
            className="rounded-lg border border-slate-300 bg-white px-2 py-1.5 text-sm outline-none focus:border-blue-500"
          >
            <option value={10}>10</option>
            <option value={20}>20</option>
            <option value={50}>50</option>
          </select>

          <span>Total: {pagination.totalRecords}</span>

          {hasFilters && (
            <span className="text-blue-600">
              · {filteredMembers.length} shown on this page
            </span>
          )}
        </div>

        <div className="flex items-center justify-between gap-3 sm:justify-end">
          <span className="text-sm text-slate-500">
            Page {pagination.currentPage} of {pagination.totalPages || 1}
          </span>

          <div className="flex gap-2">
            <button
              type="button"
              onClick={() =>
                setCurrentPage((page) => Math.max(1, page - 1))
              }
              disabled={!pagination.hasPreviousPage || loading}
              aria-label="Previous page"
              className="rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft size={18} />
            </button>

            <button
              type="button"
              onClick={() => setCurrentPage((page) => page + 1)}
              disabled={!pagination.hasNextPage || loading}
              aria-label="Next page"
              className="rounded-lg border border-slate-300 p-2 text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronRight size={18} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
