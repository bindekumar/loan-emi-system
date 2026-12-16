
"use client";

import { useState, type FormEvent } from "react";
import { Building2, MapPin, Phone, Save, X } from "lucide-react";

import type { CreateBranchInput } from "../../validations/branch.validation";

interface BranchFormProps {
  submitting: boolean;
  onSubmit: (data: CreateBranchInput) => Promise<boolean>;
  onCancel?: () => void;
}

const initialForm: CreateBranchInput = {
  branchName: "",
  branchCode: "",
  address: "",
  city: "",
  state: "Bihar",
  pincode: "",
  contactNumber: "",
};

export default function BranchForm({
  submitting,
  onSubmit,
  onCancel,
}: BranchFormProps) {
  const [form, setForm] = useState<CreateBranchInput>(initialForm);
  const [formError, setFormError] = useState("");

  function updateField(
    field: keyof CreateBranchInput,
    value: string
  ) {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError("");

    const success = await onSubmit(form);

    if (success) {
      setForm(initialForm);
    }
  }

  const inputClass =
    "mt-2 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-[#14243A] focus:ring-2 focus:ring-[#14243A]/10";

  const labelClass = "text-sm font-semibold text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div className="flex items-center gap-3 border-b border-slate-100 pb-5">
        <div className="rounded-xl bg-slate-100 p-3 text-[#14243A]">
          <Building2 size={22} />
        </div>
        <div>
          <h3 className="font-bold text-slate-900">Branch Information</h3>
          <p className="mt-1 text-xs text-slate-500">
            Enter the details of your new branch.
          </p>
        </div>
      </div>

      {formError && (
        <p className="rounded-xl bg-red-50 p-3 text-sm text-red-600">
          {formError}
        </p>
      )}

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <div>
          <label className={labelClass}>Branch Name *</label>
          <input
            required
            minLength={3}
            maxLength={100}
            value={form.branchName}
            onChange={(e) => updateField("branchName", e.target.value)}
            placeholder="e.g. Bihar Sharif Branch"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Branch Code *</label>
          <input
            required
            maxLength={20}
            value={form.branchCode}
            onChange={(e) =>
              updateField("branchCode", e.target.value.toUpperCase())
            }
            placeholder="e.g. BSR001"
            className={inputClass}
          />
        </div>

        <div className="sm:col-span-2">
          <label className={labelClass}>Complete Address *</label>
          <div className="relative">
            <MapPin
              size={17}
              className="absolute left-3 top-5 text-slate-400"
            />
            <input
              required
              minLength={5}
              maxLength={300}
              value={form.address}
              onChange={(e) => updateField("address", e.target.value)}
              placeholder="Enter complete branch address"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>

        <div>
          <label className={labelClass}>City *</label>
          <input
            required
            value={form.city}
            onChange={(e) => updateField("city", e.target.value)}
            placeholder="Enter city"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>State *</label>
          <input
            required
            value={form.state}
            onChange={(e) => updateField("state", e.target.value)}
            placeholder="Enter state"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>PIN Code *</label>
          <input
            required
            inputMode="numeric"
            maxLength={6}
            value={form.pincode}
            onChange={(e) =>
              updateField("pincode", e.target.value.replace(/\D/g, ""))
            }
            placeholder="6-digit PIN code"
            className={inputClass}
          />
        </div>

        <div>
          <label className={labelClass}>Contact Number *</label>
          <div className="relative">
            <Phone
              size={17}
              className="absolute left-3 top-5 text-slate-400"
            />
            <input
              required
              inputMode="numeric"
              maxLength={10}
              value={form.contactNumber}
              onChange={(e) =>
                updateField(
                  "contactNumber",
                  e.target.value.replace(/\D/g, "")
                )
              }
              placeholder="10-digit mobile number"
              className={`${inputClass} pl-10`}
            />
          </div>
        </div>
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={submitting}
            className="flex items-center justify-center gap-2 rounded-xl border border-slate-200 px-5 py-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 disabled:opacity-50"
          >
            <X size={17} />
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="flex items-center justify-center gap-2 rounded-xl bg-[#14243A] px-6 py-3 text-sm font-semibold text-white transition hover:bg-[#203955] disabled:cursor-not-allowed disabled:opacity-60"
        >
          <Save size={17} />
          {submitting ? "Creating Branch..." : "Create Branch"}
        </button>
      </div>
    </form>
  );
}
