
export interface EMIInstallmentCalculation {
  installmentNumber: number;
  principalAmount: number;
  interestAmount: number;
  emiAmount: number;
  outstandingPrincipal: number;
}

export interface EMIScheduleCalculation {
  principalAmount: number;
  annualInterestRate: number;
  durationMonths: number;
  interestType: "reducing" | "flat";
  emiAmount: number;
  totalInterest: number;
  totalPayable: number;
  installments: EMIInstallmentCalculation[];
}

const roundAmount = (amount: number): number =>
  Math.round((amount + Number.EPSILON) * 100) / 100;

export function calculateEMISchedule(
  principalAmount: number,
  annualInterestRate: number,
  durationMonths: number,
  interestType: "reducing" | "flat",
  approvedEMIAmount?: number
): EMIScheduleCalculation {
  if (!Number.isFinite(principalAmount) || principalAmount <= 0) {
    throw new Error("Principal amount must be greater than zero.");
  }

  if (
    !Number.isFinite(annualInterestRate) ||
    annualInterestRate < 0 ||
    annualInterestRate > 100
  ) {
    throw new Error("Invalid annual interest rate.");
  }

  if (
    !Number.isInteger(durationMonths) ||
    durationMonths < 1 ||
    durationMonths > 120
  ) {
    throw new Error("Duration must be between 1 and 120 months.");
  }

  if (interestType !== "reducing" && interestType !== "flat") {
    throw new Error("Invalid interest type.");
  }

  const principal = roundAmount(principalAmount);
  const monthlyRate = annualInterestRate / 12 / 100;

  let calculatedEMI = 0;
  let totalInterest = 0;

  if (interestType === "reducing") {
    if (monthlyRate === 0) {
      calculatedEMI = principal / durationMonths;
    } else {
      const factor = Math.pow(1 + monthlyRate, durationMonths);

      calculatedEMI =
        (principal * monthlyRate * factor) / (factor - 1);
    }

    const totalPayable =
      roundAmount(calculatedEMI) * durationMonths;

    totalInterest = roundAmount(totalPayable - principal);
  } else {
    totalInterest = roundAmount(
      (principal * annualInterestRate * durationMonths) /
        (12 * 100)
    );

    calculatedEMI =
      (principal + totalInterest) / durationMonths;
  }

  // Use the EMI already approved and stored with the loan.
  const emiAmount = roundAmount(
    approvedEMIAmount ?? calculatedEMI
  );

  if (!Number.isFinite(emiAmount) || emiAmount <= 0) {
    throw new Error("Invalid approved EMI amount.");
  }

  const installments: EMIInstallmentCalculation[] = [];

  let outstandingPrincipal = principal;
  let totalPrincipal = 0;
  let totalScheduledInterest = 0;

  for (
    let installmentNumber = 1;
    installmentNumber <= durationMonths;
    installmentNumber++
  ) {
    let installmentPrincipal = 0;
    let installmentInterest = 0;

    if (interestType === "reducing") {
      installmentInterest =
        monthlyRate === 0
          ? 0
          : roundAmount(outstandingPrincipal * monthlyRate);

      installmentPrincipal = roundAmount(
        emiAmount - installmentInterest
      );

      // Adjust the final installment to clear the balance.
      if (installmentNumber === durationMonths) {
        installmentPrincipal = outstandingPrincipal;
      }

      if (installmentPrincipal < 0) {
        throw new Error(
          "Approved EMI is insufficient to repay the principal."
        );
      }

      if (installmentPrincipal > outstandingPrincipal) {
        installmentPrincipal = outstandingPrincipal;
      }

      outstandingPrincipal = roundAmount(
        outstandingPrincipal - installmentPrincipal
      );
    } else {
      installmentInterest =
        installmentNumber === durationMonths
          ? roundAmount(totalInterest - totalScheduledInterest)
          : roundAmount(totalInterest / durationMonths);

      installmentPrincipal =
        installmentNumber === durationMonths
          ? roundAmount(principal - totalPrincipal)
          : roundAmount(principal / durationMonths);
    }

    totalPrincipal = roundAmount(
      totalPrincipal + installmentPrincipal
    );

    totalScheduledInterest = roundAmount(
      totalScheduledInterest + installmentInterest
    );

    const installmentTotal = roundAmount(
      installmentPrincipal + installmentInterest
    );

    installments.push({
      installmentNumber,
      principalAmount: installmentPrincipal,
      interestAmount: installmentInterest,
      emiAmount: installmentTotal,
      outstandingPrincipal:
        interestType === "reducing"
          ? outstandingPrincipal
          : roundAmount(principal - totalPrincipal),
    });
  }

  const scheduleTotal = roundAmount(
    installments.reduce(
      (sum, installment) => sum + installment.emiAmount,
      0
    )
  );

  return {
    principalAmount: principal,
    annualInterestRate,
    durationMonths,
    interestType,
    emiAmount,
    totalInterest: totalScheduledInterest,
    totalPayable: scheduleTotal,
    installments,
  };
}
