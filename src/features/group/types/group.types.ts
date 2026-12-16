
export interface GroupCenterInfo {
  _id: string;
  centerId: string;
  centerName: string;
  village: {
    _id: string;
    villageId: string;
    villageName: string;
    branch: {
      _id: string;
      branchId: string;
      branchName: string;
      branchCode: string;
    } | null;
  } | string;
}

export interface GroupResponse {
  _id: string;
  groupId: string;
  groupName: string;
  groupNumber: number;
  center: GroupCenterInfo | string;
  memberCount: number;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateGroupInput {
  groupName: string;
  centerId: string;
}

export interface UpdateGroupInput {
  groupName: string;
}

export interface GroupListResponse {
  success: boolean;
  message?: string;
  groups: GroupResponse[];
  pagination: {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface GroupDetailsResponse {
  success: boolean;
  message?: string;
  group: GroupResponse;
}

export interface GroupMutationResponse {
  success: boolean;
  message: string;
  group?: GroupResponse;
}

export interface GroupCenterOption {
  _id: string;
  centerId: string;
  centerName: string;
  village: {
    villageId: string;
    villageName: string;
  } | null;
  isActive: boolean;
}
