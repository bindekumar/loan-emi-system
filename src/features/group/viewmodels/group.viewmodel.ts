
"use client";

import { useCallback, useEffect, useState } from "react";

import type {
  GroupResponse,
  GroupCenterOption,
  CreateGroupInput,
  UpdateGroupInput,
} from "../types/group.types";

interface GroupPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

interface CenterApiResponse {
  success: boolean;
  message?: string;
  centers?: Array<{
    _id: string;
    centerId: string;
    centerName: string;
    village:
      | {
          villageId: string;
          villageName: string;
        }
      | string;
    isActive: boolean;
  }>;
}

const initialPagination: GroupPagination = {
  currentPage: 1,
  limit: 10,
  totalRecords: 0,
  totalPages: 0,
  hasNextPage: false,
  hasPreviousPage: false,
};

export function useGroupViewModel() {
  const [groups, setGroups] = useState<GroupResponse[]>([]);
  const [centers, setCenters] = useState<GroupCenterOption[]>([]);

  const [pagination, setPagination] =
    useState<GroupPagination>(initialPagination);

  const [selectedGroup, setSelectedGroup] =
    useState<GroupResponse | null>(null);

  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [centersLoading, setCentersLoading] = useState(false);
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // FETCH CENTERS
  const fetchCenters = useCallback(async () => {
    setCentersLoading(true);

    try {
      const response = await fetch(
        "/api/admin/centers?page=1&limit=10",
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result: CenterApiResponse = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Unable to fetch centers."
        );
      }

      const activeCenters: GroupCenterOption[] = (
        result.centers ?? []
      )
        .filter((center) => center.isActive)
        .filter(
          (center) =>
            typeof center.village === "object" &&
            center.village !== null
        )
        .map((center) => ({
          _id: center._id,
          centerId: center.centerId,
          centerName: center.centerName,
          village:
            typeof center.village === "object"
              ? {
                  villageId: center.village.villageId,
                  villageName: center.village.villageName,
                }
              : null,
          isActive: center.isActive,
        }));

      setCenters(activeCenters);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Unable to fetch centers."
      );
    } finally {
      setCentersLoading(false);
    }
  }, []);

  // FETCH GROUPS
  const fetchGroups = useCallback(
    async (
      page = 1,
      limit = 10,
      centerId?: string
    ): Promise<void> => {
      setLoading(true);
      setError(null);

      try {
        const params = new URLSearchParams({
          page: String(page),
          limit: String(limit),
        });

        if (centerId) {
          params.set("centerId", centerId);
        }

        const response = await fetch(
          `/api/admin/groups?${params.toString()}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch groups."
          );
        }

        setGroups(result.groups ?? []);
        setPagination(result.pagination ?? initialPagination);
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch groups."
        );
      } finally {
        setLoading(false);
      }
    },
    []
  );

  // CREATE GROUP
  const createGroup = useCallback(
    async (data: CreateGroupInput): Promise<boolean> => {
      setSubmitting(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await fetch("/api/admin/groups", {
          method: "POST",
          credentials: "include",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify(data),
        });

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to create group."
          );
        }

        setSuccessMessage(
          result.message || "Group created successfully."
        );

        await fetchGroups(1, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to create group."
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchGroups, pagination.limit]
  );

  // VIEW GROUP DETAILS
  const viewGroup = useCallback(
    async (
      group: GroupResponse
    ): Promise<GroupResponse | null> => {
      setActionLoading(group._id);
      setError(null);

      try {
        const response = await fetch(
          `/api/admin/groups/${group._id}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to fetch group details."
          );
        }

        setSelectedGroup(result.group);

        return result.group;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to fetch group details."
        );

        return null;
      } finally {
        setActionLoading(null);
      }
    },
    []
  );

  // UPDATE GROUP
  const updateGroup = useCallback(
    async (
      id: string,
      data: UpdateGroupInput
    ): Promise<boolean> => {
      setSubmitting(true);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await fetch(
          `/api/admin/groups/${id}`,
          {
            method: "PUT",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify(data),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update group."
          );
        }

        setSuccessMessage(
          result.message || "Group updated successfully."
        );

        await fetchGroups(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update group."
        );

        return false;
      } finally {
        setSubmitting(false);
      }
    },
    [fetchGroups, pagination.currentPage, pagination.limit]
  );

  // ACTIVATE / DEACTIVATE GROUP
  const updateGroupStatus = useCallback(
    async (group: GroupResponse): Promise<boolean> => {
      setActionLoading(group._id);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await fetch(
          `/api/admin/groups/${group._id}`,
          {
            method: "PATCH",
            credentials: "include",
            headers: {
              "Content-Type": "application/json",
            },
            body: JSON.stringify({
              isActive: !group.isActive,
            }),
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to update group status."
          );
        }

        setSuccessMessage(
          result.message || "Group status updated successfully."
        );

        await fetchGroups(
          pagination.currentPage,
          pagination.limit
        );

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to update group status."
        );

        return false;
      } finally {
        setActionLoading(null);
      }
    },
    [fetchGroups, pagination.currentPage, pagination.limit]
  );

  // DELETE GROUP
  const deleteGroup = useCallback(
    async (group: GroupResponse): Promise<boolean> => {
      setActionLoading(group._id);
      setError(null);
      setSuccessMessage(null);

      try {
        const response = await fetch(
          `/api/admin/groups/${group._id}`,
          {
            method: "DELETE",
            credentials: "include",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Unable to delete group."
          );
        }

        setSuccessMessage(
          result.message || "Group deleted successfully."
        );

        const nextPage =
          groups.length === 1 && pagination.currentPage > 1
            ? pagination.currentPage - 1
            : pagination.currentPage;

        await fetchGroups(nextPage, pagination.limit);

        return true;
      } catch (err) {
        setError(
          err instanceof Error
            ? err.message
            : "Unable to delete group."
        );

        return false;
      } finally {
        setActionLoading(null);
      }
    },
    [
      fetchGroups,
      groups.length,
      pagination.currentPage,
      pagination.limit,
    ]
  );

  // PAGINATION
  const changePage = useCallback(
    (page: number) => {
      void fetchGroups(page, pagination.limit);
    },
    [fetchGroups, pagination.limit]
  );

  const changePageSize = useCallback(
    (limit: number) => {
      void fetchGroups(1, limit);
    },
    [fetchGroups]
  );

  // INITIAL LOAD
  useEffect(() => {
    void fetchCenters();
    void fetchGroups(1, 10);
  }, [fetchCenters, fetchGroups]);

  return {
    groups,
    centers,
    pagination,
    selectedGroup,
    loading,
    submitting,
    centersLoading,
    actionLoading,
    error,
    successMessage,

    fetchCenters,
    fetchGroups,
    createGroup,
    viewGroup,
    updateGroup,
    updateGroupStatus,
    deleteGroup,
    changePage,
    changePageSize,
    setSelectedGroup,
  };
}
