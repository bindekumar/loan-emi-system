 
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  CenterResponse,
  CenterVillageOption,
  CenterListResponse,
  CenterDetailsResponse,
  CenterMutationResponse,
  CreateCenterInput,
} from "../types/center.types";

interface VillageListApiResponse {
  success: boolean;
  villages: CenterVillageOption[];
}

export function useCenterViewModel() {
  const [centers, setCenters] = useState<CenterResponse[]>([]);
  const [villages, setVillages] = useState<CenterVillageOption[]>([]);

  const [pagination, setPagination] = useState({
    currentPage: 1,
    limit: 10,
    totalRecords: 0,
    totalPages: 0,
    hasNextPage: false,
    hasPreviousPage: false,
  });

  const [selectedCenter, setSelectedCenter] =
    useState<CenterResponse | null>(null);

  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [villagesLoading, setVillagesLoading] = useState(false);

  const [error, setError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

  const fetchVillages = useCallback(async () => {
    setVillagesLoading(true);

    try {
      const response = await fetch(
        "/api/admin/villages?page=1&limit=10",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result: VillageListApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error("Unable to fetch villages.");
      }

      setVillages(
        (result.villages ?? []).filter(
          (village) => village.isActive && village.branch
        )
      );
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch villages."
      );
    } finally {
      setVillagesLoading(false);
    }
  }, []);

  const fetchCenters = useCallback(
    async (page = 1, limit = 10, villageId?: string) => {
      setLoading(true);
      setError("");

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (villageId) {
          params.set("villageId", villageId);
        }

        const response = await fetch(
          `/api/admin/centers?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result: CenterListResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error("Unable to fetch centers.");
        }

        setCenters(result.centers ?? []);
        setPagination(
          result.pagination ?? {
            currentPage: page,
            limit,
            totalRecords: 0,
            totalPages: 0,
            hasNextPage: false,
            hasPreviousPage: false,
          }
        );
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch centers."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  const createCenter = useCallback(
    async (data: CreateCenterInput): Promise<boolean> => {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      try {
        const response = await fetch("/api/admin/centers", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          credentials: "include",
          body: JSON.stringify(data),
        });

        const result: CenterMutationResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to create center."
          );
        }

        setSuccessMessage(
          result.message || "Center created successfully."
        );

        await fetchCenters(pagination.currentPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to create center."
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchCenters, pagination.currentPage, pagination.limit]
  );

  const viewCenter = useCallback(
    async (center: CenterResponse): Promise<CenterResponse | null> => {
      setActionLoading(center._id);
      setError("");

      try {
        const response = await fetch(
          `/api/admin/centers/${center._id}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result: CenterDetailsResponse = await response.json();

        if (!response.ok || !result.success || !result.center) {
          throw new Error(
            result.message || "Unable to fetch center details."
          );
        }

        setSelectedCenter(result.center);
        return result.center;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch center details."
        );
        return null;
      } finally {
        setActionLoading(null);
      }
    },
    []
  );

  const updateCenter = useCallback(
    async (
      id: string,
      data: CreateCenterInput
    ): Promise<boolean> => {
      setSubmitting(true);
      setError("");
      setSuccessMessage("");

      try {
        const response = await fetch(
          `/api/admin/centers/${id}`,
          {
            method: "PUT",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify(data),
          }
        );

        const result: CenterMutationResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update center."
          );
        }

        setSuccessMessage(
          result.message || "Center updated successfully."
        );

        await fetchCenters(pagination.currentPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update center."
        );
        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchCenters, pagination.currentPage, pagination.limit]
  );

  const updateCenterStatus = useCallback(
    async (center: CenterResponse): Promise<boolean> => {
      setActionLoading(center._id);
      setError("");
      setSuccessMessage("");

      try {
        const response = await fetch(
          `/api/admin/centers/${center._id}`,
          {
            method: "PATCH",
            headers: {
              "Content-Type": "application/json",
            },
            credentials: "include",
            body: JSON.stringify({
              isActive: !center.isActive,
            }),
          }
        );

        const result: CenterMutationResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update center status."
          );
        }

        setSuccessMessage(
          result.message || "Center status updated successfully."
        );

        await fetchCenters(pagination.currentPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update center status."
        );
        return false;
      } finally {
        setActionLoading(null);
      }
    },
    [fetchCenters, pagination.currentPage, pagination.limit]
  );

  const deleteCenter = useCallback(
    async (center: CenterResponse): Promise<boolean> => {
      setActionLoading(center._id);
      setError("");
      setSuccessMessage("");

      try {
        const response = await fetch(
          `/api/admin/centers/${center._id}`,
          {
            method: "DELETE",
            credentials: "include",
          }
        );

        const result: CenterMutationResponse = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to delete center."
          );
        }

        setSuccessMessage(
          result.message || "Center deleted successfully."
        );

        await fetchCenters(pagination.currentPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete center."
        );
        return false;
      } finally {
        setActionLoading(null);
      }
    },
    [fetchCenters, pagination.currentPage, pagination.limit]
  );

  const changePageSize = useCallback(
    async (limit: number) => {
      await fetchCenters(1, limit);
    },
    [fetchCenters]
  );

  const changePage = useCallback(
    async (page: number) => {
      await fetchCenters(page, pagination.limit);
    },
    [fetchCenters, pagination.limit]
  );

  const clearMessages = useCallback(() => {
    setError("");
    setSuccessMessage("");
  }, []);

  useEffect(() => {
    void fetchVillages();
    void fetchCenters(1, 10);
  }, [fetchVillages, fetchCenters]);

  return {
    centers,
    villages,
    pagination,
    selectedCenter,
    loading,
    submitting,
    actionLoading,
    villagesLoading,
    error,
    successMessage,
    fetchVillages,
    fetchCenters,
    createCenter,
    viewCenter,
    updateCenter,
    updateCenterStatus,
    deleteCenter,
    changePage,
    changePageSize,
    setSelectedCenter,
    clearMessages,
  };
}
