"use client";

import { useState, type FormEvent } from "react";
import {
  Building2,
  MapPin,
  Hash,
  Save,
  X,
  Loader2,
  AlertCircle,
} from "lucide-react";

import type { BranchResponse } from "@/src/features/branch/types/branch.types";
import type { CreateVillageInput } from "../../validations/village.validation";

import { createVillageSchema } from "../../validations/village.validation";

interface VillageFormProps {
  branches: BranchResponse[];
  branchesLoading: boolean;
  submitting: boolean;
  onSubmit: (data: CreateVillageInput) => Promise<boolean>;
  onCancel: () => void;
}

export default function VillageForm({
  branches,
  branchesLoading,
  submitting,
  onSubmit,
  onCancel,
}: VillageFormProps) {
  const [villageName, setVillageName] = useState("");
  const [branchId, setBranchId] = useState("");
  const [address, setAddress] = useState("");
  const [pincode, setPincode] = useState("");
  const [validationError, setValidationError] = useState<string | null>(
    null
  );

  const activeBranches = branches.filter(
    (branch) => branch.isActive
  );

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError(null);

    const formData = {
      villageName,
      branchId,
      address,
      pincode,
    };

    const result = createVillageSchema.safeParse(formData);

    if (!result.success) {
      setValidationError(result.error.issues[0]?.message ?? "Please check the form.");
      return;
    }

    const success = await onSubmit(result.data);

    if (success) {
      setVillageName("");
      setBranchId("");
      setAddress("");
      setPincode("");
      setValidationError(null);
    }
  };

  return (
    <div className="w-full overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
      <div className="flex items-center justify-between gap-4 border-b border-slate-100 px-5 py-4 sm:px-6">
        <div>
          <h2 className="text-lg font-semibold text-slate-900">
            Create New Village
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add a village and assign it to a branch.
          </p>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          aria-label="Close village form"
          className="rounded-xl border border-slate-200 p-2 text-slate-500 transition hover:bg-slate-50 hover:text-slate-900 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <X size={19} />
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5 sm:p-6">
        {validationError && (
          <div className="flex items-start gap-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            <AlertCircle size={18} className="mt-0.5 shrink-0" />
            <p>{validationError}</p>
          </div>
        )}

        {branchesLoading ? (
          <div className="flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-4 py-4 text-sm text-slate-600">
            <Loader2 size={18} className="animate-spin" />
            Loading branches...
          </div>
        ) : activeBranches.length === 0 ? (
          <div className="flex items-start gap-3 rounded-xl border border-amber-200 bg-amber-50 px-4 py-4 text-sm text-amber-800">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <div>
              <p className="font-semibold">No active branch available</p>
              <p className="mt-1">
                Please create or activate a branch before creating a village.
              </p>
            </div>
          </div>
        ) : (
          <>
            {/* Village Name */}
            <div>
              <label
                htmlFor="villageName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Village Name <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Building2
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="villageName"
                  type="text"
                  value={villageName}
                  onChange={(event) => setVillageName(event.target.value)}
                  placeholder="Enter village name"
                  maxLength={100}
                  required
                  disabled={submitting}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                />
              </div>
            </div>

            {/* Branch Selection */}
            <div>
              <label
                htmlFor="branchId"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Select Branch <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Building2
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <select
                  id="branchId"
                  value={branchId}
                  onChange={(event) => setBranchId(event.target.value)}
                  required
                  disabled={submitting}
                  className="w-full appearance-none rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                >
                  <option value="">Choose a branch</option>

                  {activeBranches.map((branch) => (
                    <option key={branch._id} value={branch._id}>
                      {branch.branchId} - {branch.branchName}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Address */}
            <div>
              <label
                htmlFor="address"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Village Address <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <MapPin
                  size={18}
                  className="absolute left-3.5 top-3.5 text-slate-400"
                />

                <textarea
                  id="address"
                  value={address}
                  onChange={(event) => setAddress(event.target.value)}
                  placeholder="Enter complete village address"
                  rows={3}
                  maxLength={300}
                  required
                  disabled={submitting}
                  className="w-full resize-y rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                />
              </div>
            </div>

            {/* PIN Code */}
            <div>
              <label
                htmlFor="pincode"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                PIN Code <span className="text-red-500">*</span>
              </label>

              <div className="relative">
                <Hash
                  size={18}
                  className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400"
                />

                <input
                  id="pincode"
                  type="text"
                  inputMode="numeric"
                  autoComplete="postal-code"
                  value={pincode}
                  onChange={(event) =>
                    setPincode(event.target.value.replace(/\D/g, "").slice(0, 6))
                  }
                  placeholder="Enter 6-digit PIN code"
                  maxLength={6}
                  required
                  disabled={submitting}
                  className="w-full rounded-xl border border-slate-200 bg-white py-3 pl-11 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
                />
              </div>
            </div>
          </>
        )}

        {/* Actions */}
        <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={
              submitting ||
              branchesLoading ||
              activeBranches.length === 0
            }
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {submitting ? (
              <>
                <Loader2 size={17} className="animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <Save size={17} />
                Create Village
              </>
            )}
          </button>
        </div>
      </form>
    </div>
  );
}