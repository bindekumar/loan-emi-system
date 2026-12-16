
"use client";

import {
  Printer,
  X,
  Receipt,
  Building2,
  CalendarDays,
} from "lucide-react";

interface PaymentReceiptData {
  paymentId: string;
  receiptNumber: string;
  paymentDate: string;
  paymentMethod: string;
  paymentStatus: string;
  paymentType: string;
  emiAmount: number;
  paidAmount: number;
  remainingAmount: number;
  transactionReference?: string;
  notes?: string;

  member:
    | {
        _id?: string;
        memberId?: string;
        fullName?: string;
        mobile?: string;
      }
    | string;

  loan:
    | {
        _id?: string;
        loanId?: string;
      }
    | string;

  emi:
    | {
        _id?: string;
        emiId?: string;
        installmentNumber?: number;
        dueDate?: string;
      }
    | string;

  collectedBy:
    | {
        _id?: string;
        name?: string;
        fullName?: string;
        email?: string;
      }
    | string;
}

interface PaymentReceiptProps {
  payment: PaymentReceiptData;
  onClose?: () => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date: string) => {
  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) {
    return "N/A";
  }

  return parsedDate.toLocaleDateString("en-IN", {
    day: "2-digit",
    month: "long",
    year: "numeric",
  });
};

const getMemberName = (member: PaymentReceiptData["member"]) =>
  typeof member === "string"
    ? member
    : member.fullName || member.memberId || member._id || "N/A";

const getMemberId = (member: PaymentReceiptData["member"]) =>
  typeof member === "string"
    ? member
    : member.memberId || member._id || "N/A";

const getMemberMobile = (member: PaymentReceiptData["member"]) =>
  typeof member === "string"
    ? "N/A"
    : member.mobile || "N/A";

const getLoanId = (loan: PaymentReceiptData["loan"]) =>
  typeof loan === "string"
    ? loan
    : loan.loanId || loan._id || "N/A";

const getEMIId = (emi: PaymentReceiptData["emi"]) =>
  typeof emi === "string"
    ? emi
    : emi.emiId || emi._id || "N/A";

const getCollectorName = (
  collector: PaymentReceiptData["collectedBy"]
) =>
  typeof collector === "string"
    ? collector
    : collector.name || collector.fullName || collector._id || "N/A";

const getMethodLabel = (method: string) => {
  const methods: Record<string, string> = {
    cash: "Cash",
    upi: "UPI",
    bank_transfer: "Bank Transfer",
    cheque: "Cheque",
  };

  return methods[method] || method;
};

export default function PaymentReceipt({
  payment,
  onClose,
}: PaymentReceiptProps) {
  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="w-full max-w-2xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-lg">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-gray-200 p-4 print:hidden">
        <div className="flex items-center gap-2">
          <Receipt size={21} className="text-blue-600" />

          <h2 className="text-lg font-bold text-gray-900">
            Payment Receipt
          </h2>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* Receipt Content */}
      <div id="payment-receipt" className="p-6 sm:p-8">
        {/* Company Header */}
        <div className="border-b-2 border-gray-800 pb-5 text-center">
          <div className="mb-2 flex justify-center">
            <div className="rounded-lg bg-blue-50 p-3">
              <Building2
                size={30}
                className="text-blue-700"
              />
            </div>
          </div>

          <h1 className="text-xl font-extrabold tracking-wide text-gray-900">
            ASPANDANA FINANCE PVT LTD.
          </h1>

          <p className="mt-1 text-sm font-medium text-gray-600">
            Bihar Sharif Branch
          </p>

          <p className="mt-3 text-sm font-bold uppercase tracking-widest text-blue-700">
            Payment Receipt
          </p>
        </div>

        {/* Receipt Information */}
        <div className="my-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <p className="text-xs text-gray-500">
              Receipt Number
            </p>

            <p className="mt-1 font-bold text-gray-900">
              {payment.receiptNumber}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-gray-500">
              Payment ID
            </p>

            <p className="mt-1 font-bold text-gray-900">
              {payment.paymentId}
            </p>
          </div>

          <div>
            <p className="text-xs text-gray-500">
              Payment Date
            </p>

            <p className="mt-1 flex items-center gap-2 font-medium text-gray-800">
              <CalendarDays size={15} />
              {formatDate(payment.paymentDate)}
            </p>
          </div>

          <div className="sm:text-right">
            <p className="text-xs text-gray-500">
              Payment Status
            </p>

            <p className="mt-1 font-bold uppercase text-green-700">
              {payment.paymentStatus}
            </p>
          </div>
        </div>

        {/* Member Details */}
        <div className="mb-5 rounded-lg border border-gray-200 p-4">
          <h3 className="mb-3 border-b border-gray-100 pb-2 text-sm font-bold uppercase text-gray-700">
            Member Details
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-500">
                Member Name
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {getMemberName(payment.member)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Member ID
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {getMemberId(payment.member)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Mobile Number
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {getMemberMobile(payment.member)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Loan ID
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {getLoanId(payment.loan)}
              </p>
            </div>
          </div>
        </div>

        {/* EMI Details */}
        <div className="mb-5 rounded-lg border border-gray-200 p-4">
          <h3 className="mb-3 border-b border-gray-100 pb-2 text-sm font-bold uppercase text-gray-700">
            EMI Details
          </h3>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <p className="text-xs text-gray-500">
                EMI ID
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {getEMIId(payment.emi)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Installment Number
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {typeof payment.emi === "string"
                  ? "N/A"
                  : payment.emi.installmentNumber ?? "N/A"}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                EMI Amount
              </p>

              <p className="mt-1 text-sm font-semibold text-gray-900">
                {formatCurrency(payment.emiAmount)}
              </p>
            </div>

            <div>
              <p className="text-xs text-gray-500">
                Payment Type
              </p>

              <p className="mt-1 text-sm font-semibold uppercase text-gray-900">
                {payment.paymentType}
              </p>
            </div>
          </div>
        </div>

        {/* Payment Summary */}
        <div className="mb-5 overflow-hidden rounded-lg border border-gray-300">
          <div className="bg-gray-50 px-4 py-3">
            <h3 className="text-sm font-bold uppercase text-gray-700">
              Payment Summary
            </h3>
          </div>

          <div className="space-y-3 p-4">
            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-600">
                EMI Amount
              </span>

              <span className="font-semibold text-gray-900">
                {formatCurrency(payment.emiAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 text-sm">
              <span className="text-gray-600">
                Amount Paid
              </span>

              <span className="font-semibold text-green-700">
                {formatCurrency(payment.paidAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t border-gray-200 pt-3 text-sm">
              <span className="font-semibold text-gray-700">
                Remaining Amount
              </span>

              <span className="font-bold text-red-600">
                {formatCurrency(payment.remainingAmount)}
              </span>
            </div>

            <div className="flex justify-between gap-3 border-t-2 border-gray-800 pt-3">
              <span className="font-bold text-gray-900">
                Total Received
              </span>

              <span className="text-xl font-extrabold text-green-700">
                {formatCurrency(payment.paidAmount)}
              </span>
            </div>
          </div>
        </div>

        {/* Transaction Details */}
        <div className="mb-6 space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Payment Method
            </span>

            <span className="font-semibold text-gray-900">
              {getMethodLabel(payment.paymentMethod)}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Transaction Reference
            </span>

            <span className="break-all text-right font-semibold text-gray-900">
              {payment.transactionReference || "N/A"}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-500">
              Collected By
            </span>

            <span className="font-semibold text-gray-900">
              {getCollectorName(payment.collectedBy)}
            </span>
          </div>
        </div>

        {/* Notes */}
        {payment.notes && (
          <div className="mb-6 rounded-lg bg-gray-50 p-3">
            <p className="text-xs font-bold uppercase text-gray-500">
              Notes
            </p>

            <p className="mt-1 text-sm text-gray-800">
              {payment.notes}
            </p>
          </div>
        )}

        {/* Footer */}
        <div className="border-t border-dashed border-gray-400 pt-5 text-center">
          <p className="text-sm font-semibold text-gray-800">
            Thank you for your payment.
          </p>

          <p className="mt-2 text-xs text-gray-500">
            This is a computer-generated receipt.
          </p>

          <p className="mt-1 text-xs text-gray-500">
            Please keep this receipt for your records.
          </p>
        </div>
      </div>

      {/* Action Buttons */}
      <div className="flex gap-3 border-t border-gray-200 p-4 print:hidden">
        <button
          type="button"
          onClick={handlePrint}
          className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700"
        >
          <Printer size={18} />
          Print Receipt
        </button>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg border border-gray-300 px-5 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
          >
            Close
          </button>
        )}
      </div>

      {/* Print Styling */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }

          #payment-receipt,
          #payment-receipt * {
            visibility: visible;
          }

          #payment-receipt {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            padding: 20px;
            background: white;
          }

          @page {
            size: A4;
            margin: 12mm;
          }
        }
      `}</style>
    </div>
  );
}
