
"use client";

import { useEffect, useState, type FormEvent } from "react";
import {
  Loader2,
  UserPlus,
  ShieldCheck,
  AlertCircle,
  RefreshCw,
} from "lucide-react";

import KYCDocuments, {
  type KYCSelectedDocument,
} from "../kyc-documents/kyc-documents";

interface CenterOption {
  _id: string;
  centerId: string;
  centerName: string;
  isActive?: boolean;
}

interface KYCFormProps {
  onSuccess?: () => void;
}

const initialForm = {
  fullName: "",
  fatherName: "",
  motherName: "",
  dateOfBirth: "",
  gender: "",
  mobile: "",
  alternateMobile: "",
  email: "",
  aadhaarNumber: "",
  panNumber: "",
  address: {
    houseNumber: "",
    street: "",
    landmark: "",
    villageName: "",
    postOffice: "",
    policeStation: "",
    district: "",
    state: "",
    pincode: "",
  },
  centerId: "",
};

export default function KYCForm({ onSuccess }: KYCFormProps) {
  const [form, setForm] = useState(initialForm);

  const [centers, setCenters] = useState<CenterOption[]>([]);
  const [loadingCenters, setLoadingCenters] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [uploadingDocuments, setUploadingDocuments] = useState(false);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [documentErrors, setDocumentErrors] = useState<string[]>([]);

  const [selectedDocuments, setSelectedDocuments] = useState<
    KYCSelectedDocument[]
  >([]);

  const [uploadedDocumentIds, setUploadedDocumentIds] = useState<string[]>(
    []
  );

  const [documentsKey, setDocumentsKey] = useState(0);

  const [registeredMemberId, setRegisteredMemberId] = useState("");
  const [registeredMemberCode, setRegisteredMemberCode] = useState("");

  const registrationComplete = Boolean(registeredMemberId);

  useEffect(() => {
    const fetchCenters = async () => {
      try {
        const response = await fetch(
          "/api/admin/centers?page=1&limit=10",
          { credentials: "include" }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to load Centers.");
        }

        setCenters(
          Array.isArray(result.centers)
            ? result.centers.filter(
                (center: CenterOption) => center.isActive !== false
              )
            : []
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to load Centers."
        );
      } finally {
        setLoadingCenters(false);
      }
    };

    fetchCenters();
  }, []);

  const updateField = (
    field: keyof typeof form,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      [field]: value,
    }));
  };

  const updateAddress = (
    field: keyof typeof form.address,
    value: string
  ) => {
    setForm((previous) => ({
      ...previous,
      address: {
        ...previous.address,
        [field]: value,
      },
    }));
  };

  const resetDocumentSelection = () => {
    setSelectedDocuments([]);
    setUploadedDocumentIds([]);
    setDocumentsKey((previous) => previous + 1);
    setDocumentErrors([]);
  };

  const uploadPendingDocuments = async (memberId: string) => {
    const pendingDocuments = selectedDocuments.filter(
      (document) => !uploadedDocumentIds.includes(document.id)
    );

    if (pendingDocuments.length === 0) {
      setSuccess("Member registered successfully. All documents are uploaded.");
      return true;
    }

    setUploadingDocuments(true);
    setDocumentErrors([]);

    const failedDocuments: string[] = [];
    const successfulIds: string[] = [];

    try {
      for (const document of pendingDocuments) {
        try {
          const formData = new FormData();

          formData.append("memberId", memberId);
          formData.append("documentType", document.documentType);
          formData.append("file", document.file);

          const response = await fetch("/api/admin/kyc/documents", {
            method: "POST",
            credentials: "include",
            body: formData,
          });

          const result = await response.json();

          if (!response.ok || !result.success) {
            throw new Error(
              result.message || "Document upload failed."
            );
          }

          successfulIds.push(document.id);
        } catch (err) {
          failedDocuments.push(
            `${document.file.name}: ${
              err instanceof Error
                ? err.message
                : "Upload failed."
            }`
          );
        }
      }

      if (successfulIds.length > 0) {
        setUploadedDocumentIds((previous) => [
          ...previous,
          ...successfulIds,
        ]);
      }

      setDocumentErrors(failedDocuments);

      if (failedDocuments.length > 0) {
        setSuccess(
          `Member ${registeredMemberCode} registered successfully. ${
            successfulIds.length
          } document(s) uploaded. ${
            failedDocuments.length
          } document(s) failed. Please retry.`
        );

        return false;
      }

      setSuccess(
        `Member ${registeredMemberCode} registered successfully. All ${
          selectedDocuments.length
        } document(s) uploaded successfully.`
      );

      resetDocumentSelection();
      return true;
    } finally {
      setUploadingDocuments(false);
    }
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");
    setDocumentErrors([]);

    if (registrationComplete) {
      setError(
        "This Member is already registered. Please upload pending documents using Retry Upload."
      );
      return;
    }

    if (!form.centerId) {
      setError("Please select a Center.");
      return;
    }

    setSubmitting(true);

    try {
      const response = await fetch("/api/admin/kyc", {
        method: "POST",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          ...form,
          motherName: form.motherName || undefined,
          alternateMobile: form.alternateMobile || undefined,
          email: form.email || undefined,
          panNumber: form.panNumber || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        const validationErrors = result.errors?.fieldErrors;

        const firstError = validationErrors
          ? Object.values(validationErrors).flat()[0]
          : undefined;

        throw new Error(
          (typeof firstError === "string" && firstError) ||
            result.message ||
            "KYC submission failed."
        );
      }

      const member = result.member;

      if (!member?._id || !member?.memberId) {
        throw new Error(
          "Member registration response is missing the Member ID. Please check the Member record before retrying registration."
        );
      }

      setRegisteredMemberId(member._id);
      setRegisteredMemberCode(member.memberId);

      setForm(initialForm);

      onSuccess?.();

      if (selectedDocuments.length > 0) {
        await uploadPendingDocuments(member._id);
      } else {
        setSuccess(
          `Member registered successfully. Member ID: ${member.memberId}`
        );
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleRetryDocuments = async () => {
    if (!registeredMemberId || uploadingDocuments) return;

    setError("");
    setSuccess("");

    try {
      await uploadPendingDocuments(registeredMemberId);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to upload documents."
      );
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

  const labelClass =
    "mb-1.5 block text-sm font-medium text-slate-700";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
          <UserPlus size={23} />
        </div>

        <div>
          <h2 className="text-xl font-semibold text-slate-900">
            Member KYC Registration
          </h2>

          <p className="text-sm text-slate-500">
            Enter member information to complete registration.
          </p>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {success && (
        <div
          role="status"
          className="flex items-start gap-2 rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
        >
          <ShieldCheck size={18} className="mt-0.5 shrink-0" />
          <p>{success}</p>
        </div>
      )}

      {/* PERSONAL DETAILS */}
      <section className="space-y-4 rounded-xl border border-slate-200 p-4">
        <h3 className="font-semibold text-slate-800">
          1. Personal Information
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Full Name *</label>
            <input
              className={inputClass}
              value={form.fullName}
              onChange={(e) =>
                updateField("fullName", e.target.value)
              }
              required
              minLength={2}
              maxLength={100}
              disabled={registrationComplete}
              placeholder="Enter full name"
            />
          </div>

          <div>
            <label className={labelClass}>Father Name *</label>
            <input
              className={inputClass}
              value={form.fatherName}
              onChange={(e) =>
                updateField("fatherName", e.target.value)
              }
              required
              minLength={2}
              maxLength={100}
              disabled={registrationComplete}
              placeholder="Enter father name"
            />
          </div>

          <div>
            <label className={labelClass}>Mother Name</label>
            <input
              className={inputClass}
              value={form.motherName}
              onChange={(e) =>
                updateField("motherName", e.target.value)
              }
              maxLength={100}
              disabled={registrationComplete}
              placeholder="Enter mother name"
            />
          </div>

          <div>
            <label className={labelClass}>Date of Birth *</label>
            <input
              type="date"
              className={inputClass}
              value={form.dateOfBirth}
              max={new Date().toISOString().split("T")[0]}
              onChange={(e) =>
                updateField("dateOfBirth", e.target.value)
              }
              required
              disabled={registrationComplete}
            />
          </div>

          <div>
            <label className={labelClass}>Gender *</label>
            <select
              className={inputClass}
              value={form.gender}
              onChange={(e) =>
                updateField("gender", e.target.value)
              }
              required
              disabled={registrationComplete}
            >
              <option value="">Select Gender</option>
              <option value="male">Male</option>
              <option value="female">Female</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div>
            <label className={labelClass}>Mobile Number *</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[6-9][0-9]{9}"
              className={inputClass}
              value={form.mobile}
              onChange={(e) =>
                updateField(
                  "mobile",
                  e.target.value.replace(/\D/g, "")
                )
              }
              required
              disabled={registrationComplete}
              placeholder="10-digit mobile number"
            />
          </div>

          <div>
            <label className={labelClass}>Alternate Mobile</label>
            <input
              type="tel"
              inputMode="numeric"
              maxLength={10}
              pattern="[6-9][0-9]{9}"
              className={inputClass}
              value={form.alternateMobile}
              onChange={(e) =>
                updateField(
                  "alternateMobile",
                  e.target.value.replace(/\D/g, "")
                )
              }
              disabled={registrationComplete}
              placeholder="Alternate mobile number"
            />
          </div>

          <div>
            <label className={labelClass}>Email</label>
            <input
              type="email"
              className={inputClass}
              value={form.email}
              onChange={(e) =>
                updateField("email", e.target.value)
              }
              maxLength={150}
              disabled={registrationComplete}
              placeholder="example@email.com"
            />
          </div>
        </div>
      </section>

      {/* KYC NUMBERS */}
      <section className="space-y-4 rounded-xl border border-slate-200 p-4">
        <h3 className="font-semibold text-slate-800">
          2. KYC Information
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className={labelClass}>Aadhaar Number *</label>
            <input
              type="password"
              inputMode="numeric"
              autoComplete="off"
              maxLength={12}
              className={inputClass}
              value={form.aadhaarNumber}
              onChange={(e) =>
                updateField(
                  "aadhaarNumber",
                  e.target.value.replace(/\D/g, "")
                )
              }
              required
              pattern="[0-9]{12}"
              disabled={registrationComplete}
              placeholder="12-digit Aadhaar number"
            />

            <p className="mt-1 text-xs text-slate-500">
              Only last 4 digits should be stored in the database.
            </p>
          </div>

          <div>
            <label className={labelClass}>PAN Number</label>
            <input
              type="text"
              autoComplete="off"
              maxLength={10}
              className={inputClass}
              value={form.panNumber}
              onChange={(e) =>
                updateField(
                  "panNumber",
                  e.target.value.toUpperCase()
                )
              }
              disabled={registrationComplete}
              placeholder="ABCDE1234F"
            />
          </div>
        </div>
      </section>

      {/* DOCUMENT ATTACHMENTS */}
      <section className="space-y-4">
        <h3 className="font-semibold text-slate-800">
          3. Document Attachments
        </h3>

        <KYCDocuments
          key={documentsKey}
          onDocumentsChange={setSelectedDocuments}
          disabled={uploadingDocuments || registrationComplete}
        />

        {documentErrors.length > 0 && (
          <div className="space-y-2 rounded-lg border border-red-200 bg-red-50 p-3">
            <p className="text-sm font-semibold text-red-800">
              Some documents could not be uploaded:
            </p>

            {documentErrors.map((message, index) => (
              <p
                key={`${index}-${message}`}
                className="text-sm text-red-700"
              >
                • {message}
              </p>
            ))}
          </div>
        )}
      </section>

      {/* ADDRESS */}
      <section className="space-y-4 rounded-xl border border-slate-200 p-4">
        <h3 className="font-semibold text-slate-800">
          4. Address Information
        </h3>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {(
            [
              ["houseNumber", "House Number"],
              ["street", "Street"],
              ["landmark", "Landmark"],
              ["villageName", "Village Name *"],
              ["postOffice", "Post Office"],
              ["policeStation", "Police Station"],
              ["district", "District *"],
              ["state", "State *"],
              ["pincode", "PIN Code *"],
            ] as const
          ).map(([field, label]) => (
            <div key={field}>
              <label className={labelClass}>{label}</label>

              <input
                className={inputClass}
                value={form.address[field]}
                onChange={(e) => {
                  const value =
                    field === "pincode"
                      ? e.target.value.replace(/\D/g, "").slice(0, 6)
                      : e.target.value;

                  updateAddress(field, value);
                }}
                required={[
                  "villageName",
                  "district",
                  "state",
                  "pincode",
                ].includes(field)}
                maxLength={field === "pincode" ? 6 : 150}
                disabled={registrationComplete}
                placeholder={`Enter ${label.replace(" *", "").toLowerCase()}`}
              />
            </div>
          ))}
        </div>
      </section>

      {/* CENTER ASSIGNMENT */}
      <section className="space-y-3 rounded-xl border border-blue-200 bg-blue-50/50 p-4">
        <h3 className="font-semibold text-slate-800">
          5. Center Assignment
        </h3>

        <div>
          <label className={labelClass}>Select Center *</label>

          <select
            className={inputClass}
            value={form.centerId}
            onChange={(e) =>
              updateField("centerId", e.target.value)
            }
            required
            disabled={
              loadingCenters ||
              centers.length === 0 ||
              registrationComplete
            }
          >
            <option value="">
              {loadingCenters
                ? "Loading Centers..."
                : centers.length === 0
                  ? "No active Centers available"
                  : "Select Center"}
            </option>

            {centers.map((center) => (
              <option key={center._id} value={center._id}>
                {center.centerId} - {center.centerName}
              </option>
            ))}
          </select>
        </div>

        <p className="text-xs leading-5 text-slate-600">
          Group will be assigned automatically to the next available
          Group. Each Center can have a maximum of 5 Groups, and each
          Group can contain a maximum of 10 Members.
        </p>
      </section>

      {/* ACTIONS */}
      <div className="flex flex-col justify-end gap-3 border-t border-slate-200 pt-4 sm:flex-row">
        {registrationComplete && uploadedDocumentIds.length < selectedDocuments.length && (
          <button
            type="button"
            onClick={handleRetryDocuments}
            disabled={uploadingDocuments}
            className="inline-flex items-center justify-center gap-2 rounded-lg border border-blue-300 bg-white px-6 py-3 text-sm font-semibold text-blue-700 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {uploadingDocuments ? (
              <Loader2 size={18} className="animate-spin" />
            ) : (
              <RefreshCw size={17} />
            )}

            {uploadingDocuments ? "Uploading..." : "Retry Document Upload"}
          </button>
        )}

        {!registrationComplete && (
          <button
            type="submit"
            disabled={
              submitting ||
              loadingCenters ||
              centers.length === 0 ||
              uploadingDocuments
            }
            className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting && (
              <Loader2 size={18} className="animate-spin" />
            )}

            {submitting ? "Registering..." : "Register Member"}
          </button>
        )}
      </div>
    </form>
  );
}
