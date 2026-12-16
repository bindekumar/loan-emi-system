
import type {
  PaymentMethod,
  PaymentType,
  PaymentStatus,
} from "../models/Payment.model";

export interface CreatePaymentInput {
  emiId: string;
  amount: number;
  paymentMethod: PaymentMethod;
  collectedBy: string;
  transactionReference?: string;
  paymentDate?: Date;
  notes?: string;
}

export interface PaymentResponse {
  _id: string;
  paymentId: string;

  emi: string;
  loan: string;
  member: string;

  paymentType: PaymentType;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;

  emiAmount: number;
  paidAmount: number;
  remainingAmount: number;

  transactionReference?: string;
  paymentDate: string;
  collectedBy: string;

  receiptNumber: string;
  notes?: string;

  reversedAt?: string;
  reversedBy?: string;
  reversalReason?: string;

  createdAt: string;
  updatedAt: string;
}

export interface PaymentPagination {
  currentPage: number;
  limit: number;
  totalRecords: number;
  totalPages: number;
}

export interface PaymentListResponse {
  success: boolean;
  payments: PaymentResponse[];
  pagination: PaymentPagination;
}

export interface PaymentDetailResponse {
  success: boolean;
  payment: PaymentResponse;
}

export interface CollectPaymentResponse {
  success: boolean;
  message: string;
  payment: PaymentResponse;
}

export interface PaymentListQuery {
  page?: number;
  limit?: number;
  search?: string;
  paymentMethod?: PaymentMethod;
  paymentStatus?: PaymentStatus;
  memberId?: string;
  loanId?: string;
  emiId?: string;
  fromDate?: string;
  toDate?: string;
}
