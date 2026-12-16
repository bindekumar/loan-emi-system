
"use client";

import { useCallback, useState } from "react";

export type KYCDocumentType =
  | "aadhaar"
  | "pan"
  | "voter-id"
  | "address-proof"
  | "photo"
  | "other";

export interface KYCDocumentResponse {
  id: string;
  memberId: string;
  documentType: KYCDocumentType;
  originalName: string;
  mimeType: string;
  fileSize: number;
  uploadedBy: string;
  createdAt: string;
}

interface DocumentPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface DocumentListResponse {
  success: boolean;
  message?: string;
  documents?: KYCDocumentResponse[];
  pagination?: DocumentPagination;
}

interface UploadResponse {
  success: boolean;
  message?: string;
  document?: KYCDocumentResponse;
}

interface DeleteResponse {
  success: boolean;
  message?: string;
}

const INITIAL_PAGINATION: DocumentPagination = {
  currentPage: 1,
  limit: 10,
  totalRecords: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

async function readResponse<T>(response: Response): Promise<T> {
  return response.json() as Promise<T>;
}

export function useKYCDocumentViewModel() {
  const [documents, setDocuments] = useState<KYCDocumentResponse[]>([]);
  const [pagination, setPagination] =
    useState<DocumentPagination>(INITIAL_PAGINATION);

  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  /**
   * Fetch member documents
   */
  const fetchDocuments = useCallback(
    async (
      memberId: string,
      page = 1,
      limit = 10
    ): Promise<boolean> => {
      if (!memberId.trim()) {
        setError("Member ID is required.");
        return false;
      }

      setLoading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const params = new URLSearchParams({
          memberId,
          page: String(page),
          limit: String(limit),
        });

        const response = await fetch(
          `/api/admin/kyc/documents?${params.toString()}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        const result = await readResponse<DocumentListResponse>(response);

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Unable to fetch documents.");
        }

        setDocuments(result.documents || []);
        setPagination(result.pagination || INITIAL_PAGINATION);

        return true;
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Unable to fetch KYC documents.";

        setError(message);
        setDocuments([]);
        return false;
      } finally {
        setLoading(false);
      }
    },
    []
  );

  /**
   * Upload KYC document
   */
  const uploadDocument = useCallback(
    async (input: {
      memberId: string;
      documentType: KYCDocumentType;
      file: File;
    }): Promise<boolean> => {
      setUploading(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const formData = new FormData();

        formData.append("memberId", input.memberId);
        formData.append("documentType", input.documentType);
        formData.append("file", input.file);

        const response = await fetch("/api/admin/kyc/documents", {
          method: "POST",
          credentials: "same-origin",
          body: formData,
        });

        const result = await readResponse<UploadResponse>(response);

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Document upload failed.");
        }

        setSuccessMessage(
          result.message || "Document uploaded successfully."
        );

        await fetchDocuments(input.memberId, pagination.currentPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to upload KYC document."
        );

        return false;
      } finally {
        setUploading(false);
      }
    },
    [fetchDocuments, pagination.currentPage, pagination.limit]
  );

  /**
   * Download document
   */
  const downloadDocument = useCallback(
    async (document: KYCDocumentResponse): Promise<boolean> => {
      setActionLoading(document.id);
      setError(null);

      try {
        const response = await fetch(
          `/api/admin/kyc/documents/${encodeURIComponent(document.id)}`,
          {
            method: "GET",
            credentials: "same-origin",
            cache: "no-store",
          }
        );

        if (!response.ok) {
          const result = await readResponse<{ message?: string }>(response);
          throw new Error(result.message || "Document download failed.");
        }

        const blob = await response.blob();
        const objectUrl = URL.createObjectURL(blob);

        try {
          const anchor = window.document.createElement("a");
          anchor.href = objectUrl;
          anchor.download = document.originalName;
          anchor.style.display = "none";

          window.document.body.appendChild(anchor);
          anchor.click();
          anchor.remove();
        } finally {
          window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
        }

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to download document."
        );

        return false;
      } finally {
        setActionLoading(null);
      }
    },
    []
  );

  /**
   * Delete document
   */
  const deleteDocument = useCallback(
    async (document: KYCDocumentResponse): Promise<boolean> => {
      setActionLoading(document.id);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await fetch(
          `/api/admin/kyc/documents/${encodeURIComponent(document.id)}`,
          {
            method: "DELETE",
            credentials: "same-origin",
          }
        );

        const result = await readResponse<DeleteResponse>(response);

        if (!response.ok || !result.success) {
          throw new Error(result.message || "Document deletion failed.");
        }

        setDocuments((previous) =>
          previous.filter((item) => item.id !== document.id)
        );

        setPagination((previous) => ({
          ...previous,
          totalRecords: Math.max(0, previous.totalRecords - 1),
        }));

        setSuccessMessage(
          result.message || "Document deleted successfully."
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete KYC document."
        );

        return false;
      } finally {
        setActionLoading(null);
      }
    },
    []
  );

  const clearMessages = useCallback(() => {
    setError(null);
    setSuccessMessage(null);
  }, []);

  return {
    documents,
    pagination,
    loading,
    uploading,
    actionLoading,
    error,
    successMessage,
    fetchDocuments,
    uploadDocument,
    downloadDocument,
    deleteDocument,
    clearMessages,
  };
}
