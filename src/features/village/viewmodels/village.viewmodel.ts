
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  VillageResponse,
  VillagePagination,
  CreateVillageResponse,
  VillageListResponse,
  VillageDetailsResponse,
} from "../types/village.types";

import type { CreateVillageInput } from "../validations/village.validation";

import type { BranchResponse } from "@/src/features/branch/types/branch.types";

interface BranchListApiResponse {
  success: boolean;
  branches: BranchResponse[];
  message?: string;
}

export function useVillageViewModel() {
  const [villages, setVillages] = useState<VillageResponse[]>([]);

  const [branches, setBranches] = useState<BranchResponse[]>([]);

  const [pagination, setPagination] = useState<VillagePagination>({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [selectedVillage, setSelectedVillage] =
    useState<VillageResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState(false);
  const [branchesLoading, setBranchesLoading] = useState(false);

  const [error, setError] = useState<string | null>(null);

  const [successMessage, setSuccessMessage] =
    useState<string | null>(null);

  // FETCH BRANCHES FOR VILLAGE FORM
  const fetchBranches = useCallback(async () => {
    try {
      setBranchesLoading(true);

      const response = await fetch(
        "/api/admin/branches?page=1&limit=50",
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result: BranchListApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch branches."
        );
      }

      setBranches(result.branches);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch branches."
      );
    } finally {
      setBranchesLoading(false);
    }
  }, []);

  // FETCH VILLAGES
  const fetchVillages = useCallback(
    async (
      page = 1,
      limit = pagination.limit,
      branchId?: string
    ) => {
      try {
        setLoading(true);
        setError(null);

        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (branchId) {
          params.set("branchId", branchId);
        }

        const response = await fetch(
          `/api/admin/villages?${params.toString()}`,
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const result: VillageListResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch villages."
          );
        }

        setVillages(result.villages);
        setPagination(result.pagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch villages."
        );
      } finally {
        setLoading(false);
      }
    },
    [pagination.limit]
  );

  // CREATE VILLAGE
  const createVillage = useCallback(
    async (data: CreateVillageInput): Promise<boolean> => {
      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch("/api/admin/villages", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        const result: CreateVillageResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to create village."
          );
        }

        setSuccessMessage(result.message);

        await fetchVillages(1, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to create village."
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchVillages, pagination.limit]
  );

  // VIEW VILLAGE
  const viewVillage = useCallback(async (id: string) => {
    try {
      setActionLoading(true);
      setError(null);

      const response = await fetch(
        `/api/admin/villages/${encodeURIComponent(id)}`,
        {
          method: "GET",
          cache: "no-store",
        }
      );

      const result: VillageDetailsResponse = await response.json();

      if (!response.ok || !result.success || !result.village) {
        throw new Error(
          result.message || "Unable to fetch village details."
        );
      }

      setSelectedVillage(result.village);

      return result.village;
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch village details."
      );

      return null;
    } finally {
      setActionLoading(false);
    }
  }, []);

  // UPDATE VILLAGE
  const updateVillage = useCallback(
    async (
      id: string,
      data: CreateVillageInput
    ): Promise<boolean> => {
      try {
        setSubmitting(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/villages/${encodeURIComponent(id)}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );

        const result: VillageDetailsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update village."
          );
        }

        setSuccessMessage(
          result.message || "Village updated successfully."
        );

        setSelectedVillage(null);

        await fetchVillages(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update village."
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchVillages, pagination.currentPage, pagination.limit]
  );

  // ACTIVATE / DEACTIVATE VILLAGE
  const updateVillageStatus = useCallback(
    async (
      id: string,
      isActive: boolean
    ): Promise<boolean> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/villages/${encodeURIComponent(id)}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ isActive }),
          }
        );

        const result: VillageDetailsResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update village status."
          );
        }

        setSuccessMessage(
          result.message || "Village status updated."
        );

        await fetchVillages(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update village status."
        );

        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [fetchVillages, pagination.currentPage, pagination.limit]
  );

  // DELETE VILLAGE
  const deleteVillage = useCallback(
    async (id: string): Promise<boolean> => {
      try {
        setActionLoading(true);
        setError(null);
        setSuccessMessage(null);

        const response = await fetch(
          `/api/admin/villages/${encodeURIComponent(id)}`,
          {
            method: "DELETE",
          }
        );

        const result: {
          success: boolean;
          message?: string;
        } = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to delete village."
          );
        }

        setSuccessMessage(
          result.message || "Village deleted successfully."
        );

        setSelectedVillage(null);

        const nextPage =
          villages.length === 1 && pagination.currentPage > 1
            ? pagination.currentPage - 1
            : pagination.currentPage;

        await fetchVillages(nextPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete village."
        );

        return false;
      } finally {
        setActionLoading(false);
      }
    },
    [
      villages.length,
      fetchVillages,
      pagination.currentPage,
      pagination.limit,
    ]
  );

  // CHANGE PAGE SIZE
  const changePageSize = useCallback(
    async (limit: number) => {
      await fetchVillages(1, limit);
    },
    [fetchVillages]
  );

  // INITIAL DATA
  useEffect(() => {
    void fetchVillages(1, 10);
    void fetchBranches();
  }, [fetchVillages, fetchBranches]);

  return {
    villages,
    branches,
    pagination,
    selectedVillage,

    loading,
    submitting,
    actionLoading,
    branchesLoading,

    error,
    successMessage,

    fetchVillages,
    fetchBranches,
    createVillage,
    viewVillage,
    updateVillage,
    updateVillageStatus,
    deleteVillage,
    changePageSize,
    setSelectedVillage,
  };
}
