
"use client";

import { useState, type FormEvent } from "react";
import { Loader2, Users, X } from "lucide-react";

import type {
  CreateGroupInput,
  GroupCenterOption,
} from "../../types/group.types";

interface GroupFormProps {
  centers: GroupCenterOption[];
  submitting: boolean;
  centersLoading: boolean;
  onSubmit: (data: CreateGroupInput) => Promise<boolean>;
  onCancel?: () => void;
}

export default function GroupForm({
  centers,
  submitting,
  centersLoading,
  onSubmit,
  onCancel,
}: GroupFormProps) {
  const [groupName, setGroupName] = useState("");
  const [centerId, setCenterId] = useState("");
  const [validationError, setValidationError] = useState("");

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");

    const trimmedName = groupName.trim();

    if (trimmedName.length < 2) {
      setValidationError("Group name must be at least 2 characters.");
      return;
    }

    if (!centerId) {
      setValidationError("Please select a center.");
      return;
    }

    const success = await onSubmit({
      groupName: trimmedName,
      centerId,
    });

    if (success) {
      setGroupName("");
      setCenterId("");
    }
  };

  return (
    <div className="w-full rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Create New Group
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Create a group under an existing center.
          </p>
        </div>

        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            aria-label="Close form"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-800 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        {validationError && (
          <div
            role="alert"
            className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {validationError}
          </div>
        )}

        <div>
          <label
            htmlFor="groupName"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Group Name <span className="text-red-500">*</span>
          </label>

          <input
            id="groupName"
            type="text"
            value={groupName}
            onChange={(event) => setGroupName(event.target.value)}
            placeholder="Enter group name"
            maxLength={100}
            required
            disabled={submitting}
            className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          />
        </div>

        <div>
          <label
            htmlFor="centerId"
            className="mb-2 block text-sm font-medium text-slate-700"
          >
            Select Center <span className="text-red-500">*</span>
          </label>

          <select
            id="centerId"
            value={centerId}
            onChange={(event) => setCenterId(event.target.value)}
            required
            disabled={submitting || centersLoading || centers.length === 0}
            className="w-full rounded-xl border border-slate-300 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
          >
            <option value="">
              {centersLoading
                ? "Loading centers..."
                : centers.length === 0
                  ? "No active centers available"
                  : "Select a center"}
            </option>

            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerId} - {center.centerName}
                {center.village
                  ? ` (${center.village.villageName})`
                  : ""}
              </option>
            ))}
          </select>

          {centers.length === 0 && !centersLoading && (
            <p className="mt-2 text-xs text-amber-600">
              Please create an active center before creating a group.
            </p>
          )}
        </div>

        <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
          <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-blue-900">
            <Users size={18} />
            Group Capacity Rules
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="rounded-lg bg-white p-3">
              <p className="text-xs text-slate-500">Groups per Center</p>
              <p className="mt-1 text-xl font-bold text-slate-900">5</p>
            </div>

            <div className="rounded-lg bg-white p-3">
              <p className="text-xs text-slate-500">Members per Group</p>
              <p className="mt-1 text-xl font-bold text-slate-900">10</p>
            </div>
          </div>

          <p className="mt-3 text-xs leading-5 text-blue-800">
            Maximum 50 members per center. Group number and member count
            are managed automatically by the system.
          </p>
        </div>

        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              disabled={submitting}
              className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            disabled={
              submitting ||
              centersLoading ||
              centers.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && <Loader2 size={17} className="animate-spin" />}
            {submitting ? "Creating Group..." : "Create Group"}
          </button>
        </div>
      </form>
    </div>
  );
}
