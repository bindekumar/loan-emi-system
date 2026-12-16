
"use client";

import { useEffect, useState } from "react";
import { Building2, MapPin, X, Save } from "lucide-react";

import type {
  CenterVillageOption,
  CreateCenterInput,
} from "../../types/center.types";

import { createCenterSchema } from "../../validations/center.validation";

interface CenterFormProps {
  villages: CenterVillageOption[];
  villagesLoading: boolean;
  submitting: boolean;
  initialData?: CreateCenterInput;
  submitLabel?: string;
  onSubmit: (data: CreateCenterInput) => Promise<boolean>;
  onCancel: () => void;
}

export default function CenterForm({
  villages,
  villagesLoading,
  submitting,
  initialData,
  submitLabel = "Create Center",
  onSubmit,
  onCancel,
}: CenterFormProps) {
  const [formData, setFormData] = useState<CreateCenterInput>({
    centerName: "",
    villageId: "",
    address: "",
    pincode: "",
  });

  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (initialData) {
      setFormData(initialData);
    }
  }, [initialData]);

  const handleChange = (
    field: keyof CreateCenterInput,
    value: string
  ) => {
    setFormData((previous) => ({
      ...previous,
      [field]: value,
    }));

    setValidationError("");
  };

  const handleSubmit = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    const parsed = createCenterSchema.safeParse(formData);

    if (!parsed.success) {
      setValidationError(
        parsed.error.issues[0]?.message ??
          "Please check the entered details."
      );
      return;
    }

    const success = await onSubmit(parsed.data);

    if (success) {
      setFormData({
        centerName: "",
        villageId: "",
        address: "",
        pincode: "",
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm"
    >
      <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-50 text-blue-700">
            <Building2 size={20} />
          </div>

          <div>
            <h2 className="text-base font-bold text-slate-900">
              Center Information
            </h2>
            <p className="text-xs text-slate-500">
              Enter center details below
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
          aria-label="Close form"
        >
          <X size={19} />
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 p-5 sm:grid-cols-2 sm:p-6">
        <div className="sm:col-span-2">
          <label
            htmlFor="centerName"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Center Name <span className="text-red-500">*</span>
          </label>

          <input
            id="centerName"
            type="text"
            value={formData.centerName}
            onChange={(event) =>
              handleChange("centerName", event.target.value)
            }
            placeholder="Enter center name"
            maxLength={100}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="villageId"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Select Village <span className="text-red-500">*</span>
          </label>

          <select
            id="villageId"
            value={formData.villageId}
            onChange={(event) =>
              handleChange("villageId", event.target.value)
            }
            required
            disabled={villagesLoading || submitting}
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10 disabled:bg-slate-50"
          >
            <option value="">
              {villagesLoading
                ? "Loading villages..."
                : "Select village"}
            </option>

            {villages.map((village) => (
              <option key={village._id} value={village._id}>
                {village.villageName} ({village.villageId}) —{" "}
                {village.branch?.branchName ?? "No Branch"}
              </option>
            ))}
          </select>

          {!villagesLoading && villages.length === 0 && (
            <p className="mt-2 text-xs text-amber-600">
              No active villages with an active branch found.
              Please create or activate a village first.
            </p>
          )}
        </div>

        <div className="sm:col-span-2">
          <label
            htmlFor="address"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            Center Address
          </label>

          <div className="relative">
            <MapPin
              size={17}
              className="absolute left-3 top-3.5 text-slate-400"
            />

            <textarea
              id="address"
              value={formData.address}
              onChange={(event) =>
                handleChange("address", event.target.value)
              }
              placeholder="Enter center address"
              rows={3}
              maxLength={300}
              className="w-full resize-none rounded-xl border border-slate-200 bg-white py-3 pl-10 pr-4 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
            />
          </div>
        </div>

        <div>
          <label
            htmlFor="pincode"
            className="mb-2 block text-sm font-semibold text-slate-700"
          >
            PIN Code <span className="text-red-500">*</span>
          </label>

          <input
            id="pincode"
            type="text"
            inputMode="numeric"
            value={formData.pincode}
            onChange={(event) =>
              handleChange(
                "pincode",
                event.target.value.replace(/\D/g, "").slice(0, 6)
              )
            }
            placeholder="6-digit PIN code"
            maxLength={6}
            required
            className="w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-900 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:ring-4 focus:ring-blue-500/10"
          />
        </div>

        {validationError && (
          <div
            role="alert"
            className="sm:col-span-2 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
          >
            {validationError}
          </div>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 bg-slate-50/70 px-5 py-4 sm:flex-row sm:justify-end sm:px-6">
        <button
          type="button"
          onClick={onCancel}
          disabled={submitting}
          className="rounded-xl border border-slate-200 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100 disabled:opacity-50"
        >
          Cancel
        </button>

        <button
          type="submit"
          disabled={
            submitting ||
            villagesLoading ||
            villages.length === 0
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-800 disabled:cursor-not-allowed disabled:opacity-50"
        >
          <Save size={16} />

          {submitting ? "Saving..." : submitLabel}
        </button>
      </div>
    </form>
  );
}
