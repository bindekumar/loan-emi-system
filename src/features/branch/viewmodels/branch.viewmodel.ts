
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  BranchResponse,
  CreateBranchResponse,
} from "../types/branch.types";

import type { CreateBranchInput } from "../validations/branch.validation";

interface BranchPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface BranchListResponse {
  success: boolean;
  branches: BranchResponse[];
  pagination: BranchPagination;
  message?: string;
}

interface BranchDetailsResponse {
  success: boolean;
  message?: string;
  branch?: BranchResponse;
}

export function useBranchViewModel() {
  const [branches, setBranches] = useState<BranchResponse[]>([]);
  const [pagination, setPagination] = useState<BranchPagination>({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [selectedBranch, setSelectedBranch] =
    useState<BranchResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  // FETCH BRANCHES
  const fetchBranches = useCallback(
    async (page = 1, limit = pagination.limit) => {
      try {
        setLoading(true);
        setError(null);

        const response = await fetch(
          `/api/admin/branches?page=${page}&limit=${limit}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result: BranchListResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch branches."
          );
        }

        setBranches(result.branches);
        setPagination(result.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch branches."
        );
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit]
  );

  // CREATE BRANCH
  const createBranch = useCallback(
    async (data: CreateBranchInput): Promise<boolean> => {
      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch("/api/admin/branches", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        const result: CreateBranchResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to create branch."
          );
        }

        setSuccessMessage(result.message);
        await fetchBranches(1, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to create branch."
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchBranches, pagination.limit]
  );

  // VIEW SINGLE BRANCH
  const viewBranch = useCallback(async (id: string) => {
    try {
      setActionLoading(true);
      setError(null);

      const response = await fetch(
        `/api/admin/branches/${encodeURIComponent(id)}`,
        { cache: "no-store" }
      );

      const result: BranchDetailsResponse = await response.json();

      if (!response.ok || !result.success || !result.branch) {
        throw new Error(
          result.message || "Unable to fetch branch details."
        );
      }

      setSelectedBranch(result.branch);
      return result.branch;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch branch details."
      );
      return null;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // UPDATE BRANCH
  const updateBranch = useCallback(
    async (
      id: string,
      data: CreateBranchInput
    ): Promise<boolean> => {
      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/branches/${encodeURIComponent(id)}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );

        const result: BranchDetailsResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update branch."
          );
        }

        setSuccessMessage(
          result.message || "Branch updated successfully."
        );

        setSelectedBranch(null);
        await fetchBranches(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update branch."
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchBranches, pagination.currentPage, pagination.limit]
  );

  // ACTIVATE / DEACTIVATE BRANCH
  const updateBranchStatus = useCallback(
    async (id: string, isActive: boolean): Promise<boolean> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/branches/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ isActive }),
          }
        );

        const result: BranchDetailsResponse =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update branch status."
          );
        }

        setSuccessMessage(
          result.message || "Branch status updated."
        );

        await fetchBranches(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update branch status."
        );
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchBranches, pagination.currentPage, pagination.limit]
  );

  // DELETE BRANCH
  const deleteBranch = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/branches/${encodeURIComponent(id)}`,
          { method: "DELETE" }
        );

        const result: { success: boolean; message?: string } =
          await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to delete branch."
          );
        }

        setSuccessMessage(
          result.message || "Branch deleted successfully."
        );

        setSelectedBranch(null);

        const nextPage =
          branches.length === 1 && pagination.currentPage > 1
            ? pagination.currentPage - 1
            : pagination.currentPage;

        await fetchBranches(nextPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete branch."
        );
        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [
      branches.length,
      fetchBranches,
      pagination.currentPage,
      pagination.limit,
    ]
  );

  // CHANGE PAGE SIZE
  const changePageSize = useCallback(
    async (limit: number) => {
      await fetchBranches(1, limit);
    },
    [fetchBranches]
  );

  useEffect(() => {
    void fetchBranches(1, 10);
  }, []);

  return {
    branches,
    pagination,
    selectedBranch,
    loading,
    submitting,
    actionLoading,
    error,
    successMessage,
    fetchBranches,
    createBranch,
    viewBranch,
    updateBranch,
    updateBranchStatus,
    deleteBranch,
    changePageSize,
    setSelectedBranch,
  };
}
