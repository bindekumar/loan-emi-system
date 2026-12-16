
import type { KYCStatus, MemberGender } from "../models/Member.model";

export interface KYCAddress {
  houseNumber?: string;
  street?: string;
  landmark?: string;
  villageName: string;
  postOffice?: string;
  policeStation?: string;
  district: string;
  state: string;
  pincode: string;
}

export interface CreateKYCInput {
  fullName: string;
  fatherName: string;
  motherName?: string;
  dateOfBirth: string;
  gender: MemberGender;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  aadhaarNumber: string;
  panNumber?: string;
  address: KYCAddress;
  centerId: string;
}

export interface UpdateKYCStatusInput {
  kycStatus: "verified" | "rejected";
  rejectionReason?: string;
}

export interface KYCResponse {
  _id: string;
  memberId: string;
  fullName: string;
  fatherName: string;
  motherName?: string;
  dateOfBirth: string;
  gender: MemberGender;
  mobile: string;
  alternateMobile?: string;
  email?: string;
  aadhaarLast4?: string;
  panLast4?: string;
  address: KYCAddress;

  center: {
    _id: string;
    centerId: string;
    centerName: string;
  };

  group: {
    _id: string;
    groupId: string;
    groupName: string;
    groupNumber: number;
  };

  kycStatus: KYCStatus;
  rejectionReason?: string;
  verifiedAt?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface KYCListResponse {
  success: boolean;
  members: KYCResponse[];
  pagination: {
    currentPage: number;
    limit: number;
    totalRecords: number;
    totalPages: number;
    hasNextPage: boolean;
    hasPreviousPage: boolean;
  };
}

export interface KYCDetailsResponse {
  success: boolean;
  member: KYCResponse;
}

export interface KYCMutationResponse {
  success: boolean;
  message: string;
  member?: KYCResponse;
}

export interface KYCCenterOption {
  _id: string;
  centerId: string;
  centerName: string;
  villageName?: string;
  branchName?: string;
}
