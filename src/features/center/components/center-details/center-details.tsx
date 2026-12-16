
"use client";

import {
  X,
  Building2,
  MapPin,
  MapPinned,
  Hash,
  CalendarDays,
  Power,
} from "lucide-react";

import type { CenterResponse } from "../../types/center.types";

interface CenterDetailsProps {
  center: CenterResponse;
  onClose: () => void;
}

export default function CenterDetails({
  center,
  onClose,
}: CenterDetailsProps) {
  const village =
    typeof center.village === "object"
      ? center.village
      : null;

  const branch = village?.branch ?? null;

  const formatDate = (date?: string) => {
    if (!date) return "—";

    const parsedDate = new Date(date);

    if (Number.isNaN(parsedDate.getTime())) return "—";

    return parsedDate.toLocaleString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const detailItems = [
    {
      label: "Center ID",
      value: center.centerId || "—",
      icon: Hash,
    },
    {
      label: "Center Name",
      value: center.centerName || "—",
      icon: Building2,
    },
    {
      label: "Village ID",
      value: village?.villageId || "—",
      icon: Hash,
    },
    {
      label: "Village Name",
      value: village?.villageName || "—",
      icon: MapPin,
    },
    {
      label: "Branch ID",
      value: branch?.branchId || "—",
      icon: Hash,
    },
    {
      label: "Branch Name",
      value: branch?.branchName || "—",
      icon: Building2,
    },
    {
      label: "Branch Code",
      value: branch?.branchCode || "—",
      icon: Hash,
    },
    {
      label: "PIN Code",
      value: center.pincode || "—",
      icon: MapPinned,
    },
    {
      label: "Address",
      value: center.address || "Not provided",
      icon: MapPin,
    },
    {
      label: "Created At",
      value: formatDate(center.createdAt),
      icon: CalendarDays,
    },
    {
      label: "Last Updated",
      value: formatDate(center.updatedAt),
      icon: CalendarDays,
    },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 backdrop-blur-sm sm:p-5">
      <div className="max-h-[90vh] w-full max-w-2xl overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
              <Building2 size={21} />
            </div>

            <div>
              <h2 className="text-lg font-bold text-slate-900">
                Center Details
              </h2>
              <p className="text-xs text-slate-500">
                {center.centerId || "Center information"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900"
            aria-label="Close details"
          >
            <X size={20} />
          </button>
        </div>

        <div className="max-h-[calc(90vh-145px)] overflow-y-auto p-5 sm:p-6">
          <div className="mb-5 flex items-center justify-between rounded-xl border border-slate-100 bg-slate-50 p-4">
            <div>
              <p className="text-xs font-medium text-slate-500">
                Center Status
              </p>

              <p
                className={`mt-1 text-sm font-bold ${
                  center.isActive
                    ? "text-emerald-700"
                    : "text-slate-600"
                }`}
              >
                {center.isActive ? "Active" : "Inactive"}
              </p>
            </div>

            <div
              className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                center.isActive
                  ? "bg-emerald-100 text-emerald-700"
                  : "bg-slate-200 text-slate-600"
              }`}
            >
              <Power size={19} />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {detailItems.map((item) => {
              const Icon = item.icon;

              return (
                <div
                  key={item.label}
                  className="rounded-xl border border-slate-100 bg-white p-4"
                >
                  <div className="mb-2 flex items-center gap-2 text-slate-400">
                    <Icon size={15} />
                    <span className="text-xs font-medium">
                      {item.label}
                    </span>
                  </div>

                  <p className="break-words text-sm font-semibold text-slate-800">
                    {item.value}
                  </p>
                </div>
              );
            })}
          </div>
        </div>

        <div className="flex justify-end border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:px-6">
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
