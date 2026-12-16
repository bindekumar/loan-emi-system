
"use client";

import {
  X,
  MapPin,
  Building2,
  Hash,
  CalendarDays,
  Clock,
  CheckCircle2,
  XCircle,
} from "lucide-react";

import type { VillageResponse } from "../../types/village.types";

interface VillageDetailsProps {
  village: VillageResponse;
  onClose: () => void;
}

export default function VillageDetails({
  village,
  onClose,
}: VillageDetailsProps) {
  const branch =
    typeof village.branch === "string" ? null : village.branch;

  const formatDate = (date: string) => {
    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) {
      return "—";
    }

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const details = [
    {
      label: "Village ID",
      value: village.villageId,
      icon: Hash,
    },
    {
      label: "Village Name",
      value: village.villageName,
      icon: MapPin,
    },
    {
      label: "Branch Name",
      value: branch?.branchName ?? "Branch information unavailable",
      icon: Building2,
    },
    {
      label: "Branch ID",
      value: branch?.branchId ?? "—",
      icon: Hash,
    },
    {
      label: "Branch Code",
      value: branch?.branchCode ?? "—",
      icon: Building2,
    },
    {
      label: "PIN Code",
      value: village.pincode,
      icon: Hash,
    },
    {
      label: "Village Address",
      value: village.address,
      icon: MapPin,
    },
    {
      label: "Created At",
      value: formatDate(village.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Last Updated",
      value: formatDate(village.updatedAt),
      icon: Clock,
    },
  ];

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      {/* Header */}
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Village Details
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Complete information about this village.
          </p>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close village details"
          className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900"
        >
          <X size={19} />
        </button>
      </div>

      <div className="space-y-6 p-5 sm:p-6">
        {/* Village Summary */}
        <div className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <MapPin size={23} />
            </div>

            <div>
              <h3 className="font-semibold text-slate-900">
                {village.villageName}
              </h3>
              <p className="mt-1 text-sm font-medium text-blue-700">
                {village.villageId}
              </p>
            </div>
          </div>

          <div
            className={`inline-flex w-fit items-center gap-2 rounded-full px-3 py-1.5 text-xs font-semibold ${
              village.isActive
                ? "bg-emerald-100 text-emerald-700"
                : "bg-red-100 text-red-700"
            }`}
          >
            {village.isActive ? (
              <CheckCircle2 size={15} />
            ) : (
              <XCircle size={15} />
            )}

            {village.isActive ? "Active" : "Inactive"}
          </div>
        </div>

        {/* Details Grid */}
        <div>
          <h3 className="mb-4 text-sm font-semibold text-slate-800">
            General Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {details.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-200 p-4"
                >
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
                    <Icon size={15} />
                    {item.label}
                  </div>

                  <p className="mt-2 break-words text-sm font-semibold text-slate-900">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Branch Information */}
        <div>
          <h3 className="mb-3 text-sm font-semibold text-slate-800">
            Assigned Branch
          </h3>

          <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
            <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
              <Building2 size={19} />
            </div>

            <div>
              <p className="font-semibold text-slate-900">
                {branch?.branchName ?? "Branch information unavailable"}
              </p>

              <p className="mt-1 text-xs text-slate-500">
                {branch?.branchId ?? "Branch ID unavailable"}
                {branch?.branchCode
                  ? ` • ${branch.branchCode}`
                  : ""}
              </p>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex justify-end border-t border-slate-100 pt-5">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-slate-800"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
