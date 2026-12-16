
"use client";

import { useRef, useState } from "react";
import type { ChangeEvent } from "react";

import {
  FileText,
  Upload,
  X,
  ShieldCheck,
  AlertCircle,
} from "lucide-react";

export type KYCDocumentType =
  | "aadhaar"
  | "pan"
  | "voter-id"
  | "address-proof"
  | "photo"
  | "other";

export interface KYCSelectedDocument {
  id: string;
  file: File;
  documentType: KYCDocumentType;
}

interface KYCDocumentsProps {
  onFilesChange?: (files: File[]) => void;

  // New callback: file ke saath document type bhi milega.
  onDocumentsChange?: (documents: KYCSelectedDocument[]) => void;

  disabled?: boolean;
}

const DOCUMENT_TYPES: {
  value: KYCDocumentType;
  label: string;
}[] = [
  { value: "aadhaar", label: "Aadhaar Card" },
  { value: "pan", label: "PAN Card" },
  { value: "voter-id", label: "Voter ID" },
  { value: "address-proof", label: "Address Proof" },
  { value: "photo", label: "Member Photograph" },
  { value: "other", label: "Other Document" },
];

const MAX_FILE_SIZE = 5 * 1024 * 1024;

const ALLOWED_TYPES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/webp",
];

export default function KYCDocuments({
  onFilesChange,
  onDocumentsChange,
  disabled = false,
}: KYCDocumentsProps) {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [documents, setDocuments] = useState<KYCSelectedDocument[]>([]);
  const [documentType, setDocumentType] =
    useState<KYCDocumentType>("aadhaar");

  const [error, setError] = useState("");

  const notifyChange = (items: KYCSelectedDocument[]) => {
    setDocuments(items);

    // Backward compatibility
    onFilesChange?.(items.map((item) => item.file));

    // New callback with document type
    onDocumentsChange?.(items);
  };

  const handleFileChange = (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    setError("");

    const selectedFiles = Array.from(event.target.files ?? []);

    if (selectedFiles.length === 0) return;

    const validFiles: KYCSelectedDocument[] = [];
    const errors: string[] = [];

    for (const file of selectedFiles) {
      if (!ALLOWED_TYPES.includes(file.type)) {
        errors.push(`${file.name}: Unsupported file format.`);
        continue;
      }

      if (file.size === 0) {
        errors.push(`${file.name}: File is empty.`);
        continue;
      }

      if (file.size > MAX_FILE_SIZE) {
        errors.push(`${file.name}: File exceeds 5 MB.`);
        continue;
      }

      validFiles.push({
        id: crypto.randomUUID(),
        file,
        documentType,
      });
    }

    if (validFiles.length > 0) {
      notifyChange([...documents, ...validFiles]);
    }

    if (errors.length > 0) {
      setError(errors.join(" "));
    }

    event.target.value = "";
  };

  const removeDocument = (id: string) => {
    notifyChange(
      documents.filter((item) => item.id !== id)
    );
    setError("");
  };

  const getDocumentLabel = (value: KYCDocumentType) =>
    DOCUMENT_TYPES.find((item) => item.value === value)?.label ??
    value;

  const formatSize = (size: number) =>
    size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;

  return (
    <section className="space-y-4 rounded-xl border border-slate-200 bg-white p-4 sm:p-5">
      {/* HEADER */}
      <div className="flex items-center gap-3">
        <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
          <FileText size={22} />
        </div>

        <div>
          <h3 className="font-semibold text-slate-900">
            KYC Document Attachments
          </h3>

          <p className="text-xs text-slate-500">
            Select supporting Member documents.
          </p>
        </div>
      </div>

      {/* SECURITY INFORMATION */}
      <div className="rounded-lg border border-blue-100 bg-blue-50 p-3">
        <div className="flex gap-2 text-sm text-blue-800">
          <ShieldCheck size={18} className="shrink-0" />

          <p>
            Documents are temporarily selected in this form.
            They will be uploaded securely after Member registration.
          </p>
        </div>
      </div>

      {/* ERROR */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
        >
          <AlertCircle size={18} className="shrink-0" />

          <p>{error}</p>
        </div>
      )}

      {/* DOCUMENT TYPE AND FILE SELECT */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-[1fr_auto]">
        <div>
          <label
            htmlFor="kyc-document-type"
            className="mb-1.5 block text-sm font-medium text-slate-700"
          >
            Document Type
          </label>

          <select
            id="kyc-document-type"
            value={documentType}
            onChange={(event) =>
              setDocumentType(
                event.target.value as KYCDocumentType
              )
            }
            disabled={disabled}
            className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-blue-500 disabled:bg-slate-100"
          >
            {DOCUMENT_TYPES.map((item) => (
              <option key={item.value} value={item.value}>
                {item.label}
              </option>
            ))}
          </select>
        </div>

        <div className="flex items-end">
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            disabled={disabled}
            className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50 sm:w-auto"
          >
            <Upload size={17} />
            Select Documents
          </button>

          <input
            ref={fileInputRef}
            type="file"
            accept=".pdf,.jpg,.jpeg,.png,.webp"
            multiple
            onChange={handleFileChange}
            disabled={disabled}
            className="hidden"
          />
        </div>
      </div>

      <p className="text-xs text-slate-500">
        Allowed formats: PDF, JPG, PNG, WEBP.
        Maximum size: 5 MB per file.
      </p>

      {/* SELECTED DOCUMENTS */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <h4 className="text-sm font-semibold text-slate-800">
            Selected Documents
          </h4>

          <span className="text-xs text-slate-500">
            {documents.length} file(s)
          </span>
        </div>

        {documents.length === 0 ? (
          <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center">
            <FileText
              size={28}
              className="mx-auto mb-2 text-slate-300"
            />

            <p className="text-sm text-slate-500">
              No documents selected yet.
            </p>
          </div>
        ) : (
          documents.map((item) => (
            <div
              key={item.id}
              className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 p-3"
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="rounded-lg bg-slate-100 p-2 text-slate-600">
                  <FileText size={19} />
                </div>

                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {item.file.name}
                  </p>

                  <p className="mt-1 text-xs text-slate-500">
                    {getDocumentLabel(item.documentType)} ·{" "}
                    {formatSize(item.file.size)}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => removeDocument(item.id)}
                disabled={disabled}
                aria-label={`Remove ${item.file.name}`}
                className="shrink-0 rounded-lg p-2 text-red-500 transition hover:bg-red-50 disabled:opacity-50"
              >
                <X size={17} />
              </button>
            </div>
          ))
        )}
      </div>
    </section>
  );
}
