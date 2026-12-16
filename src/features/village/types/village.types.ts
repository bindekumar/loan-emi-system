
export interface VillageBranchInfo {
  _id: string;
  branchId: string;
  branchName: string;
  branchCode: string;
}

export interface VillageResponse {
  _id: string;
  villageId: string;
  villageName: string;
  branch: VillageBranchInfo | string;
  address: string;
  pincode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateVillageResponse {
  success: boolean;
  message: string;
  village?: VillageResponse;
}

export interface VillagePagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
  hasNextPage: boolean;
  hasPreviousPage: boolean;
}

export interface VillageListResponse {
  success: boolean;
  villages: VillageResponse[];
  pagination: VillagePagination;
  message?: string;
}

export interface VillageDetailsResponse {
  success: boolean;
  message?: string;
  village?: VillageResponse;
}
