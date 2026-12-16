
import type {
  InterestType,
} from "../models/Loan.model";

import type {
  LoanCalculationResult,
} from "../types/loan.types";

/**
 * Calculate Loan EMI
 *
 * Reducing Balance:
 * EMI = P × R × (1+R)^N / ((1+R)^N - 1)
 *
 * Flat Interest:
 * Interest = P × Annual Rate × Duration / 1200
 */

export function calculateLoanEMI(
  principalAmount: number,
  annualInterestRate: number,
  durationMonths: number,
  interestType: InterestType
): LoanCalculationResult {
  // Input validation
  if (
    !Number.isFinite(principalAmount) ||
    !Number.isFinite(annualInterestRate) ||
    !Number.isInteger(durationMonths) ||
    principalAmount <= 0 ||
    annualInterestRate < 0 ||
    annualInterestRate > 100 ||
    durationMonths < 1 ||
    durationMonths > 120
  ) {
    throw new Error("Invalid loan calculation inputs.");
  }

  let totalPayable: number;

  if (interestType === "reducing") {
    const monthlyRate = annualInterestRate / 1200;

    if (monthlyRate === 0) {
      totalPayable = principalAmount;
    } else {
      const factor = Math.pow(
        1 + monthlyRate,
        durationMonths
      );

      const emi =
        (principalAmount * monthlyRate * factor) /
        (factor - 1);

      totalPayable = Math.round(
        emi * durationMonths * 100
      ) / 100;
    }
  } else if (interestType === "flat") {
    const totalInterest =
      (principalAmount *
        annualInterestRate *
        durationMonths) /
      1200;

    totalPayable =
      Math.round(
        (principalAmount + totalInterest) * 100
      ) / 100;
  } else {
    throw new Error("Invalid interest type.");
  }

  const emiAmount =
    Math.round(
      (totalPayable / durationMonths) * 100
    ) / 100;

  const totalInterest =
    Math.round(
      (totalPayable - principalAmount) * 100
    ) / 100;

  return {
    emiAmount,
    totalInterest,
    totalPayable,
  };
}
