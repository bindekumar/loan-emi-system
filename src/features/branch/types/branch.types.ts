
export interface BranchResponse {
  _id: string;
  branchId: string;
  branchName: string;
  branchCode: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  contactNumber: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBranchResponse {
  success: boolean;
  message: string;
  branch?: BranchResponse;
}
