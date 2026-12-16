
"use client";

import { useState } from "react";
import {
  Plus,
  RefreshCw,
  Layers3,
  X,
  Loader2,
  AlertCircle,
  CheckCircle2,
} from "lucide-react";

import { useGroupViewModel } from "@/src/features/group/viewmodels/group.viewmodel";

import GroupForm from "@/src/features/group/components/group-form/group-form";
import GroupList from "@/src/features/group/components/group-list/group-list";
import GroupDetails from "@/src/features/group/components/group-details/group-details";

import type { GroupResponse } from "@/src/features/group/types/group.types";

export default function GroupsPage() {
  const {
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
    fetchGroups,
    createGroup,
    viewGroup,
    updateGroup,
    updateGroupStatus,
    deleteGroup,
    changePage,
    changePageSize,
    setSelectedGroup,
  } = useGroupViewModel();

  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingGroup, setEditingGroup] = useState<GroupResponse | null>(null);
  const [editName, setEditName] = useState("");
  const [editError, setEditError] = useState("");

  const handleCreate = async (
    data: { groupName: string; centerId: string }
  ) => {
    const success = await createGroup(data);

    if (success) {
      setShowCreateForm(false);
    }

    return success;
  };

  const handleEdit = (group: GroupResponse) => {
    setSelectedGroup(null);
    setEditingGroup(group);
    setEditName(group.groupName);
    setEditError("");
  };

  const handleUpdate = async () => {
    if (!editingGroup) return;

    const trimmedName = editName.trim();

    if (trimmedName.length < 2) {
      setEditError("Group name must be at least 2 characters.");
      return;
    }

    const success = await updateGroup(editingGroup._id, {
      groupName: trimmedName,
    });

    if (success) {
      setEditingGroup(null);
      setEditName("");
      setEditError("");
    }
  };

  const handleDelete = async (group: GroupResponse) => {
    if (group.memberCount > 0) {
      window.alert(
        "This group has members and cannot be deleted."
      );
      return;
    }

    const confirmed = window.confirm(
      `Are you sure you want to delete ${group.groupName} (${group.groupId})?`
    );

    if (!confirmed) return;

    await deleteGroup(group);
  };

  const handleToggleStatus = async (group: GroupResponse) => {
    const action = group.isActive ? "deactivate" : "activate";

    const confirmed = window.confirm(
      `Are you sure you want to ${action} ${group.groupName}?`
    );

    if (!confirmed) return;

    await updateGroupStatus(group);
  };

  const handleView = async (group: GroupResponse) => {
    const result = await viewGroup(group);

    if (result) {
      setEditingGroup(null);
      setSelectedGroup(result);
    }
  };

  const handleRefresh = async () => {
    await fetchGroups(
      pagination.currentPage,
      pagination.limit
    );
  };

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">
      {/* PAGE HEADER */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <div className="rounded-xl bg-blue-50 p-2.5 text-blue-600">
              <Layers3 size={23} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-slate-900">
                Group Management
              </h1>

              <p className="mt-1 text-sm text-slate-500">
                Manage center groups and their member capacity.
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={handleRefresh}
            disabled={loading}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:opacity-50"
          >
            <RefreshCw
              size={17}
              className={loading ? "animate-spin" : ""}
            />
            Refresh
          </button>

          <button
            type="button"
            onClick={() => {
              setEditingGroup(null);
              setSelectedGroup(null);
              setShowCreateForm((current) => !current);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-blue-700"
          >
            {showCreateForm ? <X size={18} /> : <Plus size={18} />}
            {showCreateForm ? "Close Form" : "Create Group"}
          </button>
        </div>
      </div>

      {/* SUMMARY */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Total Groups</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {pagination.totalRecords}
              </p>
            </div>

            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Layers3 size={24} />
            </div>
          </div>
        </div>

        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-slate-500">Active Centers Available</p>
              <p className="mt-2 text-3xl font-bold text-slate-900">
                {centers.length}
              </p>
            </div>

            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <CheckCircle2 size={24} />
            </div>
          </div>
        </div>
      </div>

      {/* ERROR MESSAGE */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700"
        >
          <AlertCircle size={19} className="mt-0.5 shrink-0" />
          <p>{error}</p>
        </div>
      )}

      {/* SUCCESS MESSAGE */}
      {successMessage && !error && (
        <div
          role="status"
          className="flex items-start gap-3 rounded-xl border border-green-200 bg-green-50 p-4 text-sm text-green-700"
        >
          <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
          <p>{successMessage}</p>
        </div>
      )}

      {/* CREATE FORM */}
      {showCreateForm && (
        <GroupForm
          centers={centers}
          submitting={submitting}
          centersLoading={centersLoading}
          onSubmit={handleCreate}
          onCancel={() => setShowCreateForm(false)}
        />
      )}

      {/* EDIT FORM */}
      {editingGroup && (
        <div className="rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-5 py-4">
            <div>
              <h2 className="text-lg font-semibold text-slate-900">
                Edit Group
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                {editingGroup.groupId}
              </p>
            </div>

            <button
              type="button"
              onClick={() => setEditingGroup(null)}
              disabled={submitting}
              className="rounded-lg p-2 text-slate-500 hover:bg-slate-100 disabled:opacity-50"
              aria-label="Close edit form"
            >
              <X size={20} />
            </button>
          </div>

          <div className="space-y-4 p-5">
            {editError && (
              <p role="alert" className="text-sm text-red-600">
                {editError}
              </p>
            )}

            <div>
              <label
                htmlFor="editGroupName"
                className="mb-2 block text-sm font-medium text-slate-700"
              >
                Group Name
              </label>

              <input
                id="editGroupName"
                type="text"
                value={editName}
                maxLength={100}
                onChange={(event) => setEditName(event.target.value)}
                disabled={submitting}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-slate-100"
              />
            </div>

            <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setEditingGroup(null)}
                disabled={submitting}
                className="rounded-xl border border-slate-300 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
              >
                Cancel
              </button>

              <button
                type="button"
                onClick={handleUpdate}
                disabled={submitting}
                className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {submitting && (
                  <Loader2 size={17} className="animate-spin" />
                )}
                {submitting ? "Updating..." : "Update Group"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* GROUP DETAILS */}
      {selectedGroup && (
        <GroupDetails
          group={selectedGroup}
          onClose={() => setSelectedGroup(null)}
          onEdit={handleEdit}
        />
      )}

      {/* GROUP LIST */}
      <GroupList
        groups={groups}
        loading={loading}
        actionLoading={actionLoading}
        pagination={pagination}
        onView={handleView}
        onEdit={handleEdit}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        onPageChange={changePage}
        onPageSizeChange={changePageSize}
      />

      {/* CAPACITY INFORMATION */}
      <div className="rounded-xl border border-blue-100 bg-blue-50 p-4">
        <h3 className="text-sm font-semibold text-blue-900">
          Group Capacity Policy
        </h3>

        <p className="mt-1 text-sm leading-6 text-blue-800">
          Each center can have a maximum of 5 groups. Each group can
          accommodate up to 10 members, giving a maximum capacity of
          50 members per center. Member assignment will be managed
          automatically during KYC registration.
        </p>
      </div>
    </div>
  );
}
