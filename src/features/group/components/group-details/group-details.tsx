
"use client";

import {
  X,
  Users,
  Layers3,
  MapPin,
  Building2,
  CalendarDays,
  Hash,
  ShieldCheck,
} from "lucide-react";

import type { GroupResponse } from "../../types/group.types";

interface GroupDetailsProps {
  group: GroupResponse;
  onClose: () => void;
  onEdit?: (group: GroupResponse) => void;
}

function formatDate(value: string): string {
  const date = new Date(value);

  if (Number.isNaN(date.getTime())) {
    return "N/A";
  }

  return date.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function GroupDetails({
  group,
  onClose,
  onEdit,
}: GroupDetailsProps) {
  const center =
    typeof group.center === "object" ? group.center : null;

  const village =
    center && typeof center.village === "object"
      ? center.village
      : null;

  const branch = village?.branch ?? null;

  const memberCount = Math.min(
    10,
    Math.max(0, group.memberCount)
  );

  const remainingMembers = 10 - memberCount;

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-start justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <Users size={20} />
            </div>

            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Group Details
              </h2>
              <p className="mt-0.5 text-sm text-slate-500">
                {group.groupId}
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          aria-label="Close details"
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="space-y-6 p-5">
        {/* BASIC INFORMATION */}
        <section>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Basic Information
          </h3>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Group Name</p>
              <p className="mt-1 font-semibold text-slate-900">
                {group.groupName}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Group ID</p>
              <p className="mt-1 font-semibold text-blue-700">
                {group.groupId}
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Group Number</p>
              <p className="mt-1 flex items-center gap-2 font-semibold text-slate-900">
                <Hash size={16} className="text-slate-400" />
                {group.groupNumber} / 5
              </p>
            </div>

            <div className="rounded-xl bg-slate-50 p-4">
              <p className="text-xs text-slate-500">Status</p>
              <span
                className={`mt-2 inline-flex rounded-full px-3 py-1 text-xs font-semibold ${
                  group.isActive
                    ? "bg-green-50 text-green-700"
                    : "bg-red-50 text-red-700"
                }`}
              >
                {group.isActive ? "Active" : "Inactive"}
              </span>
            </div>
          </div>
        </section>

        {/* CENTER HIERARCHY */}
        <section>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Center Information
          </h3>

          <div className="space-y-3">
            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <Building2 className="shrink-0 text-blue-600" size={20} />
              <div>
                <p className="text-xs text-slate-500">Center</p>
                <p className="font-semibold text-slate-900">
                  {center?.centerName || "Center information unavailable"}
                </p>
                {center?.centerId && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {center.centerId}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <MapPin className="shrink-0 text-emerald-600" size={20} />
              <div>
                <p className="text-xs text-slate-500">Village</p>
                <p className="font-semibold text-slate-900">
                  {village?.villageName || "Village information unavailable"}
                </p>
                {village?.villageId && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {village.villageId}
                  </p>
                )}
              </div>
            </div>

            <div className="flex items-center gap-3 rounded-xl border border-slate-200 p-4">
              <Layers3 className="shrink-0 text-violet-600" size={20} />
              <div>
                <p className="text-xs text-slate-500">Branch</p>
                <p className="font-semibold text-slate-900">
                  {branch?.branchName || "Branch information unavailable"}
                </p>
                {branch?.branchCode && (
                  <p className="mt-0.5 text-xs text-slate-500">
                    {branch.branchCode}
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* MEMBER CAPACITY */}
        <section>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Member Capacity
          </h3>

          <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2 font-semibold text-slate-900">
                <Users size={19} className="text-blue-600" />
                Members
              </div>

              <p className="text-lg font-bold text-blue-700">
                {memberCount} / 10
              </p>
            </div>

            <div
              className="h-3 overflow-hidden rounded-full bg-white"
              role="progressbar"
              aria-label="Group member capacity"
              aria-valuemin={0}
              aria-valuemax={10}
              aria-valuenow={memberCount}
            >
              <div
                className="h-full rounded-full bg-blue-600 transition-all"
                style={{ width: `${memberCount * 10}%` }}
              />
            </div>

            <div className="mt-3 flex items-center justify-between text-xs text-slate-600">
              <span>{memberCount} members assigned</span>
              <span>{remainingMembers} slots remaining</span>
            </div>
          </div>
        </section>

        {/* DATES */}
        <section>
          <h3 className="mb-4 text-sm font-semibold uppercase tracking-wide text-slate-500">
            Record Information
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
              <CalendarDays
                size={18}
                className="mt-0.5 shrink-0 text-slate-400"
              />
              <div>
                <p className="text-xs text-slate-500">Created At</p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(group.createdAt)}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3 rounded-xl border border-slate-200 p-4">
              <ShieldCheck
                size={18}
                className="mt-0.5 shrink-0 text-slate-400"
              />
              <div>
                <p className="text-xs text-slate-500">Last Updated</p>
                <p className="mt-1 text-sm font-medium text-slate-800">
                  {formatDate(group.updatedAt)}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* ACTIONS */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onClose}
            className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
          >
            Close
          </button>

          {onEdit && (
            <button
              type="button"
              onClick={() => onEdit(group)}
              className="rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700"
            >
              Edit Group
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
