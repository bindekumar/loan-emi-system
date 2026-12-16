
import {
  getPayments,
  getPaymentById,
  getPaymentsByMemberId,
  getPaymentsByLoanId,
  getPaymentsByEMIId,
} from "../services/payment.service";

import type { GetPaymentsInput } from "../services/payment.service";

export async function getPaymentsViewModel(input: GetPaymentsInput = {}) {
  return getPayments(input);
}

export async function getPaymentDetailsViewModel(paymentId: string) {
  return getPaymentById(paymentId);
}

export async function getMemberPaymentsViewModel(
  memberId: string,
  page = 1,
  limit = 10
) {
  return getPaymentsByMemberId(memberId, page, limit);
}

export async function getLoanPaymentsViewModel(
  loanId: string,
  page = 1,
  limit = 10
) {
  return getPaymentsByLoanId(loanId, page, limit);
}

export async function getEMIPaymentsViewModel(
  emiId: string,
  page = 1,
  limit = 10
) {
  return getPaymentsByEMIId(emiId, page, limit);
}
