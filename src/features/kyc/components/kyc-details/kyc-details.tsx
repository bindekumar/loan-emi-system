
"use client";

import { useCallback, useEffect, useState } from "react";
import {
  X,
  Loader2,
  RefreshCw,
  ShieldCheck,
  ShieldX,
  UserRound,
  MapPin,
  FileText,
  Download,
  CalendarDays,
} from "lucide-react";

import type { KYCResponse } from "../../types/kyc.types";

interface KYCDetailsProps {
  memberId: string;
  onClose: () => void;
  onUpdated?: () => void;
}

interface MemberDetailsApiResponse {
  success: boolean;
  message?: string;
  member?: KYCResponse;
}

interface UploadedDocument {
  _id: string;
  documentType: string;
  originalName: string;
  mimeType: string;
  fileSize: number;
  createdAt: string;
}

interface DocumentsApiResponse {
  success: boolean;
  message?: string;
  documents?: UploadedDocument[];
}

const DOCUMENT_LABELS: Record<string, string> = {
  aadhaar: "Aadhaar Card",
  pan: "PAN Card",
  "voter-id": "Voter ID",
  "address-proof": "Address Proof",
  photo: "Member Photograph",
  other: "Other Document",
};

export default function KYCDetails({
  memberId,
  onClose,
  onUpdated,
}: KYCDetailsProps) {
  const [member, setMember] = useState<KYCResponse | null>(null);
  const [documents, setDocuments] = useState<UploadedDocument[]>([]);

  const [loading, setLoading] = useState(true);
  const [loadingDocuments, setLoadingDocuments] = useState(false);
  const [updating, setUpdating] = useState(false);
  const [downloadingId, setDownloadingId] = useState<string | null>(null);

  const [error, setError] = useState("");
  const [documentError, setDocumentError] = useState("");
  const [success, setSuccess] = useState("");
  const [rejectionReason, setRejectionReason] = useState("");

  const fetchDetails = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/admin/kyc/${memberId}`, {
        method: "GET",
        credentials: "include",
        cache: "no-store",
      });

      const result: MemberDetailsApiResponse = await response.json();

      if (!response.ok || !result.success || !result.member) {
        throw new Error(
          result.message || "Unable to load Member details."
        );
      }

      setMember(result.member);
      setRejectionReason(result.member.rejectionReason || "");
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to load Member details."
      );
    } finally {
      setLoading(false);
    }
  }, [memberId]);

  const fetchDocuments = useCallback(async () => {
    setLoadingDocuments(true);
    setDocumentError("");

    try {
      const params = new URLSearchParams({
        memberId,
        page: "1",
        limit: "50",
      });

      const response = await fetch(
        `/api/admin/kyc/documents?${params.toString()}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result: DocumentsApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to load KYC documents."
        );
      }

      setDocuments(
        Array.isArray(result.documents) ? result.documents : []
      );
    } catch (err) {
      setDocuments([]);
      setDocumentError(
        err instanceof Error
          ? err.message
          : "Unable to load KYC documents."
      );
    } finally {
      setLoadingDocuments(false);
    }
  }, [memberId]);

  useEffect(() => {
    fetchDetails();
    fetchDocuments();
  }, [fetchDetails, fetchDocuments]);

  const updateStatus = async (
    kycStatus: "verified" | "rejected"
  ) => {
    setError("");
    setSuccess("");

    if (
      kycStatus === "rejected" &&
      !rejectionReason.trim()
    ) {
      setError("Please enter a reason for rejecting this KYC.");
      return;
    }

    if (
      kycStatus === "rejected" &&
      rejectionReason.trim().length > 500
    ) {
      setError("Rejection reason cannot exceed 500 characters.");
      return;
    }

    const confirmed = window.confirm(
      kycStatus === "verified"
        ? "Are you sure you want to verify this Member's KYC?"
        : "Are you sure you want to reject this Member's KYC?"
    );

    if (!confirmed) return;

    setUpdating(true);

    try {
      const response = await fetch(`/api/admin/kyc/${memberId}`, {
        method: "PATCH",
        credentials: "include",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          kycStatus,
          ...(kycStatus === "rejected"
            ? { rejectionReason: rejectionReason.trim() }
            : {}),
        }),
      });

      const result: MemberDetailsApiResponse = await response.json();

      if (!response.ok || !result.success || !result.member) {
        throw new Error(
          result.message || "Unable to update KYC status."
        );
      }

      setMember(result.member);

      setSuccess(
        kycStatus === "verified"
          ? "KYC verified successfully."
          : "KYC rejected successfully."
      );

      onUpdated?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to update KYC status."
      );
    } finally {
      setUpdating(false);
    }
  };

  const downloadDocument = async (document: UploadedDocument) => {
    setDownloadingId(document._id);
    setDocumentError("");

    try {
      const response = await fetch(
        `/api/admin/kyc/documents/${document._id}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      if (!response.ok) {
        let message = "Unable to download document.";

        try {
          const result = await response.json();
          message = result.message || message;
        } catch {
          // Keep the default error message.
        }

        throw new Error(message);
      }

      const blob = await response.blob();
      const objectUrl = URL.createObjectURL(blob);

      const anchor = window.document.createElement("a");
      anchor.href = objectUrl;
      anchor.download = document.originalName || "kyc-document";
      window.document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();

      window.setTimeout(() => {
        URL.revokeObjectURL(objectUrl);
      }, 1000);
    } catch (err) {
      setDocumentError(
        err instanceof Error
          ? err.message
          : "Unable to download document."
      );
    } finally {
      setDownloadingId(null);
    }
  };

  const formatDate = (value?: string | Date | null) => {
    if (!value) return "N/A";

    const date = new Date(value);

    if (Number.isNaN(date.getTime())) return "N/A";

    return date.toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "long",
      year: "numeric",
    });
  };

  const formatSize = (size: number) => {
    if (!Number.isFinite(size) || size < 0) return "N/A";

    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const detailRow = (
    label: string,
    value?: string | number | null
  ) => (
    <div className="border-b border-slate-100 py-3 last:border-0">
      <p className="text-xs text-slate-500">{label}</p>
      <p className="mt-1 break-words text-sm font-medium text-slate-800">
        {value || "N/A"}
      </p>
    </div>
  );

  const statusClass = {
    pending: "bg-amber-100 text-amber-700",
    verified: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/50 p-3 sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kyc-details-title"
    >
      <div className="flex max-h-[92vh] w-full max-w-4xl flex-col overflow-hidden rounded-2xl bg-white shadow-2xl">

        {/* HEADER */}
        <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
          <div>
            <h2
              id="kyc-details-title"
              className="text-lg font-bold text-slate-900"
            >
              Member KYC Details
            </h2>

            <p className="mt-1 text-xs text-slate-500">
              Review Member information and update verification status.
            </p>
          </div>

          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 disabled:opacity-50"
            aria-label="Close details"
          >
            <X size={21} />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 space-y-5 overflow-y-auto p-4 sm:p-5">

          {loading && (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-500">
              <Loader2 size={20} className="animate-spin" />
              Loading Member details...
            </div>
          )}

          {!loading && error && !member && (
            <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
              <p>{error}</p>

              <button
                type="button"
                onClick={fetchDetails}
                className="mt-3 inline-flex items-center gap-1 font-semibold underline"
              >
                <RefreshCw size={13} />
                Retry
              </button>
            </div>
          )}

          {!loading && member && (
            <>
              {error && (
                <div
                  role="alert"
                  className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                >
                  {error}
                </div>
              )}

              {success && (
                <div
                  role="status"
                  className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700"
                >
                  {success}
                </div>
              )}

              {/* MEMBER SUMMARY */}
              <div className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3">
                  <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
                    <UserRound size={25} />
                  </div>

                  <div>
                    <h3 className="font-bold text-slate-900">
                      {member.fullName}
                    </h3>

                    <p className="mt-1 text-xs text-slate-500">
                      Member ID: {member.memberId}
                    </p>
                  </div>
                </div>

                <span
                  className={`inline-flex w-fit rounded-full px-3 py-1.5 text-xs font-semibold capitalize ${
                    statusClass[member.kycStatus]
                  }`}
                >
                  {member.kycStatus}
                </span>
              </div>

              {/* PERSONAL INFORMATION */}
              <section className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-900">
                  <UserRound size={18} className="text-blue-600" />
                  Personal Information
                </h3>

                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {detailRow("Full Name", member.fullName)}
                  {detailRow("Father Name", member.fatherName)}
                  {detailRow("Mother Name", member.motherName)}
                  {detailRow("Date of Birth", formatDate(member.dateOfBirth))}
                  {detailRow("Gender", member.gender)}
                  {detailRow("Mobile", member.mobile)}
                  {detailRow("Alternate Mobile", member.alternateMobile)}
                  {detailRow("Email", member.email)}
                </div>
              </section>

              {/* KYC NUMBERS */}
              <section className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-900">
                  <FileText size={18} className="text-blue-600" />
                  KYC Information
                </h3>

                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {detailRow(
                    "Aadhaar (Last 4 Digits)",
                    member.aadhaarLast4
                      ? `XXXX-XXXX-${member.aadhaarLast4}`
                      : "Not provided"
                  )}

                  {detailRow(
                    "PAN (Last 4 Characters)",
                    member.panLast4
                      ? `******${member.panLast4}`
                      : "Not provided"
                  )}
                </div>

                <p className="mt-2 text-xs text-slate-500">
                  Full Aadhaar and PAN numbers are not displayed here.
                </p>
              </section>

              {/* UPLOADED DOCUMENTS */}
              <section className="space-y-3 rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col justify-between gap-2 sm:flex-row sm:items-center">
                  <h3 className="flex items-center gap-2 font-semibold text-slate-900">
                    <FileText size={18} className="text-blue-600" />
                    Uploaded KYC Documents
                  </h3>

                  <button
                    type="button"
                    onClick={fetchDocuments}
                    disabled={loadingDocuments}
                    className="inline-flex items-center justify-center gap-2 rounded-lg border border-slate-300 px-3 py-2 text-xs font-medium text-slate-600 hover:bg-slate-50 disabled:opacity-50"
                  >
                    <RefreshCw
                      size={14}
                      className={loadingDocuments ? "animate-spin" : ""}
                    />
                    Refresh Documents
                  </button>
                </div>

                {documentError && (
                  <div
                    role="alert"
                    className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700"
                  >
                    {documentError}
                  </div>
                )}

                {loadingDocuments ? (
                  <div className="flex items-center justify-center gap-2 py-8 text-sm text-slate-500">
                    <Loader2 size={18} className="animate-spin" />
                    Loading documents...
                  </div>
                ) : documents.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-slate-300 py-8 text-center">
                    <FileText
                      size={28}
                      className="mx-auto mb-2 text-slate-300"
                    />

                    <p className="text-sm font-medium text-slate-700">
                      No Documents Found
                    </p>

                    <p className="mt-1 text-xs text-slate-500">
                      Uploaded Member documents will appear here.
                    </p>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {documents.map((document) => (
                      <div
                        key={document._id}
                        className="flex flex-col justify-between gap-3 rounded-lg border border-slate-200 p-3 sm:flex-row sm:items-center"
                      >
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="shrink-0 rounded-lg bg-blue-50 p-2.5 text-blue-600">
                            <FileText size={20} />
                          </div>

                          <div className="min-w-0">
                            <p className="truncate text-sm font-semibold text-slate-800">
                              {document.originalName}
                            </p>

                            <p className="mt-1 text-xs text-slate-500">
                              {DOCUMENT_LABELS[document.documentType] ||
                                document.documentType}
                              {" · "}
                              {formatSize(document.fileSize)}
                            </p>

                            <p className="mt-1 flex items-center gap-1 text-xs text-slate-400">
                              <CalendarDays size={12} />
                              {formatDate(document.createdAt)}
                            </p>
                          </div>
                        </div>

                        <button
                          type="button"
                          onClick={() => downloadDocument(document)}
                          disabled={downloadingId !== null}
                          className="inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border border-blue-200 px-3 py-2 text-xs font-semibold text-blue-600 transition hover:bg-blue-50 disabled:cursor-not-allowed disabled:opacity-50"
                        >
                          {downloadingId === document._id ? (
                            <Loader2
                              size={15}
                              className="animate-spin"
                            />
                          ) : (
                            <Download size={15} />
                          )}

                          Download
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </section>

              {/* ADDRESS */}
              <section className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-slate-900">
                  <MapPin size={18} className="text-blue-600" />
                  Address Information
                </h3>

                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {detailRow("House Number", member.address?.houseNumber)}
                  {detailRow("Street", member.address?.street)}
                  {detailRow("Landmark", member.address?.landmark)}
                  {detailRow("Village", member.address?.villageName)}
                  {detailRow("Post Office", member.address?.postOffice)}
                  {detailRow("Police Station", member.address?.policeStation)}
                  {detailRow("District", member.address?.district)}
                  {detailRow("State", member.address?.state)}
                  {detailRow("PIN Code", member.address?.pincode)}
                </div>
              </section>

              {/* CENTER AND GROUP */}
              <section className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-2 font-semibold text-slate-900">
                  Center & Group Assignment
                </h3>

                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {detailRow("Center Name", member.center?.centerName)}
                  {detailRow("Center ID", member.center?.centerId)}
                  {detailRow("Group Name", member.group?.groupName)}
                  {detailRow("Group ID", member.group?.groupId)}
                  {detailRow(
                    "Group Number",
                    member.group?.groupNumber?.toString()
                  )}
                </div>
              </section>

              {/* VERIFICATION INFORMATION */}
              <section className="rounded-xl border border-slate-200 p-4">
                <h3 className="mb-2 font-semibold text-slate-900">
                  Verification Information
                </h3>

                <div className="grid grid-cols-1 gap-x-6 sm:grid-cols-2">
                  {detailRow(
                    "Registration Date",
                    formatDate(member.createdAt)
                  )}

                  {detailRow(
                    "Verified Date",
                    formatDate(member.verifiedAt)
                  )}

                  {detailRow(
                    "Rejection Reason",
                    member.rejectionReason
                  )}
                </div>
              </section>

              {/* STATUS ACTIONS */}
              {member.kycStatus !== "verified" && (
                <section className="space-y-3 rounded-xl border border-slate-200 p-4">
                  <h3 className="font-semibold text-slate-900">
                    KYC Verification Action
                  </h3>

                  <div className="space-y-3">
                    <div>
                      <label className="mb-1.5 block text-sm font-medium text-slate-700">
                        Rejection Reason (Required when rejecting)
                      </label>

                      <textarea
                        value={rejectionReason}
                        onChange={(e) =>
                          setRejectionReason(e.target.value)
                        }
                        maxLength={500}
                        rows={3}
                        disabled={updating}
                        placeholder="Enter reason if KYC documents are incorrect..."
                        className="w-full rounded-lg border border-slate-300 px-3 py-2.5 text-sm outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-50"
                      />

                      <p className="mt-1 text-right text-xs text-slate-400">
                        {rejectionReason.length}/500
                      </p>
                    </div>

                    <div className="flex flex-col gap-3 sm:flex-row sm:justify-end">
                      <button
                        type="button"
                        onClick={() => updateStatus("rejected")}
                        disabled={updating}
                        className="inline-flex items-center justify-center gap-2 rounded-lg border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50 disabled:opacity-50"
                      >
                        {updating ? (
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <ShieldX size={17} />
                        )}

                        Reject KYC
                      </button>

                      <button
                        type="button"
                        onClick={() => updateStatus("verified")}
                        disabled={updating}
                        className="inline-flex items-center justify-center gap-2 rounded-lg bg-green-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-700 disabled:opacity-50"
                      >
                        {updating ? (
                          <Loader2
                            size={17}
                            className="animate-spin"
                          />
                        ) : (
                          <ShieldCheck size={17} />
                        )}

                        Verify KYC
                      </button>
                    </div>
                  </div>
                </section>
              )}

              {member.kycStatus === "verified" && (
                <div className="rounded-xl border border-green-200 bg-green-50 p-4 text-sm font-medium text-green-700">
                  <ShieldCheck size={18} className="mr-2 inline" />
                  This Member's KYC has been verified.
                </div>
              )}
            </>
          )}
        </div>

        {/* FOOTER */}
        <div className="flex justify-end border-t border-slate-200 bg-white px-5 py-3">
          <button
            type="button"
            onClick={onClose}
            disabled={updating}
            className="rounded-lg border border-slate-300 px-5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            Close
          </button>
        </div>
      </div>
    </div>
  );
}
