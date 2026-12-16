
export interface CenterVillageInfo {
  _id: string;
  villageId: string;
  villageName: string;
  branch: {
    _id: string;
    branchId: string;
    branchName: string;
    branchCode: string;
  } | null;
}

export interface CenterResponse {
  _id: string;
  centerId: string;
  centerName: string;
  village: CenterVillageInfo | string;
  address: string;
  pincode: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateCenterInput {
  centerName: string;
  villageId: string;
  address: string;
  pincode: string;
}

export interface UpdateCenterInput extends CreateCenterInput {}

export interface CenterListResponse {
  success: boolean;
  message?: string;
  centers: CenterResponse[];
  pagination: {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface CenterDetailsResponse {
  success: boolean;
  message?: string;
  center: CenterResponse;
}

export interface CenterMutationResponse {
  success: boolean;
  message: string;
  center?: CenterResponse;
}

export interface CenterVillageOption {
  _id: string;
  villageId: string;
  villageName: string;
  branch: {
    branchId: string;
    branchName: string;
  } | null;
  isActive: boolean;
}
