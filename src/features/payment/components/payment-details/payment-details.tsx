
"use client";

import { useEffect, useState } from "react";
import {
  X,
  Loader2,
  Receipt,
  User,
  CreditCard,
  CalendarDays,
  Landmark,
  FileText,
  IndianRupee,
} from "lucide-react";

interface Person {
  _id: string;
  memberId?: string;
  fullName?: string;
  mobile?: string;
  name?: string;
  email?: string;
}

interface LoanInfo {
  _id: string;
  loanId?: string;
  principalAmount?: number;
  status?: string;
}

interface EMIInfo {
  _id: string;
  emiId?: string;
  installmentNumber?: number;
  dueDate?: string;
  emiAmount?: number;
  paidAmount?: number;
  outstandingAmount?: number;
  status?: string;
}

interface PaymentDetailsData {
  _id: string;
  paymentId: string;
  receiptNumber: string;
  member: Person | string;
  loan: LoanInfo | string;
  emi: EMIInfo | string;
  paymentType: "full" | "partial";
  paymentMethod: string;
  paymentStatus: "completed" | "reversed";
  emiAmount: number;
  paidAmount: number;
  remainingAmount: number;
  transactionReference?: string;
  paymentDate: string;
  collectedBy: Person | string;
  notes?: string;
  reversedAt?: string;
  reversedBy?: Person | string;
  reversalReason?: string;
  createdAt: string;
}

interface PaymentDetailsProps {
  paymentId: string;
  onClose: () => void;
}

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const formatDate = (date?: string) => {
  if (!date) return "N/A";

  const parsedDate = new Date(date);

  if (Number.isNaN(parsedDate.getTime())) return "N/A";

  return parsedDate.toLocaleString("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
};

const getPersonName = (person: Person | string) => {
  if (typeof person === "string") return person;

  return person.fullName || person.name || person.memberId || person._id;
};

const getPersonId = (person: Person | string) => {
  return typeof person === "string" ? person : person.memberId || person._id;
};

const getLoanId = (loan: LoanInfo | string) => {
  return typeof loan === "string" ? loan : loan.loanId || loan._id;
};

const getEMIId = (emi: EMIInfo | string) => {
  return typeof emi === "string" ? emi : emi.emiId || emi._id;
};

const getMethodLabel = (method: string) => {
  const methods: Record<string, string> = {
    cash: "Cash",
    upi: "UPI",
    bank_transfer: "Bank Transfer",
    cheque: "Cheque",
  };

  return methods[method] || method;
};

export default function PaymentDetails({
  paymentId,
  onClose,
}: PaymentDetailsProps) {
  const [payment, setPayment] = useState<PaymentDetailsData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    async function fetchPayment() {
      try {
        setLoading(true);
        setError("");

        const response = await fetch(
          `/api/admin/payments/${encodeURIComponent(paymentId)}`,
          {
            method: "GET",
            credentials: "include",
            cache: "no-store",
          }
        );

        const result = await response.json();

        if (!response.ok || !result.success) {
          throw new Error(
            result.message || "Failed to load payment details."
          );
        }

        if (active) {
          setPayment(result.payment);
        }
      } catch (err) {
        if (active) {
          setError(
            err instanceof Error
              ? err.message
              : "Something went wrong."
          );
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    }

    void fetchPayment();

    return () => {
      active = false;
    };
  }, [paymentId]);

  const DetailRow = ({
    label,
    value,
  }: {
    label: string;
    value: string;
  }) => (
    <div className="flex flex-col gap-1 border-b border-gray-100 py-3 last:border-0 sm:flex-row sm:justify-between">
      <span className="text-sm text-gray-500">{label}</span>
      <span className="break-all text-sm font-medium text-gray-900 sm:text-right">
        {value || "N/A"}
      </span>
    </div>
  );

  return (
    <div className="w-full max-w-3xl overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-blue-50 p-2.5 text-blue-600">
            <Receipt size={22} />
          </div>

          <div>
            <h2 className="text-lg font-bold text-gray-900">
              Payment Details
            </h2>
            <p className="mt-1 text-xs text-gray-500">
              View complete payment information.
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="rounded-lg p-2 text-gray-500 hover:bg-gray-100"
        >
          <X size={20} />
        </button>
      </div>

      <div className="max-h-[75vh] overflow-y-auto p-5">
        {loading ? (
          <div className="py-16 text-center">
            <Loader2
              size={32}
              className="mx-auto animate-spin text-blue-600"
            />
            <p className="mt-3 text-sm text-gray-500">
              Loading payment details...
            </p>
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}
          </div>
        ) : payment ? (
          <div className="space-y-6">
            {/* Payment Summary */}
            <div className="rounded-xl bg-blue-50 p-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <p className="text-sm text-blue-700">
                    Payment Amount
                  </p>
                  <h3 className="mt-2 text-3xl font-bold text-blue-900">
                    {formatCurrency(payment.paidAmount)}
                  </h3>
                </div>

                <IndianRupee size={36} className="text-blue-300" />
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span
                  className={`rounded-full px-3 py-1 text-xs font-semibold ${
                    payment.paymentStatus === "completed"
                      ? "bg-green-100 text-green-700"
                      : "bg-red-100 text-red-700"
                  }`}
                >
                  {payment.paymentStatus.toUpperCase()}
                </span>

                <span className="rounded-full bg-white px-3 py-1 text-xs font-semibold text-gray-700">
                  {payment.paymentType.toUpperCase()} PAYMENT
                </span>
              </div>
            </div>

            {/* Payment Information */}
            <section>
              <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                <CreditCard size={18} className="text-blue-600" />
                Payment Information
              </h3>

              <div className="rounded-lg border border-gray-200 px-4">
                <DetailRow label="Payment ID" value={payment.paymentId} />
                <DetailRow label="Receipt Number" value={payment.receiptNumber} />
                <DetailRow label="Payment Method" value={getMethodLabel(payment.paymentMethod)} />
                <DetailRow label="Payment Date" value={formatDate(payment.paymentDate)} />
                <DetailRow label="Transaction Reference" value={payment.transactionReference || "N/A"} />
                <DetailRow label="Created At" value={formatDate(payment.createdAt)} />
              </div>
            </section>

            {/* Member Information */}
            <section>
              <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                <User size={18} className="text-blue-600" />
                Member Information
              </h3>

              <div className="rounded-lg border border-gray-200 px-4">
                <DetailRow label="Member Name" value={getPersonName(payment.member)} />
                <DetailRow label="Member ID" value={getPersonId(payment.member)} />
                <DetailRow
                  label="Mobile"
                  value={typeof payment.member === "object" ? payment.member.mobile || "N/A" : "N/A"}
                />
              </div>
            </section>

            {/* Loan and EMI */}
            <section>
              <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                <Landmark size={18} className="text-blue-600" />
                Loan & EMI Information
              </h3>

              <div className="rounded-lg border border-gray-200 px-4">
                <DetailRow label="Loan ID" value={getLoanId(payment.loan)} />
                <DetailRow label="EMI ID" value={getEMIId(payment.emi)} />
                <DetailRow
                  label="Installment Number"
                  value={typeof payment.emi === "object" ? String(payment.emi.installmentNumber ?? "N/A") : "N/A"}
                />
                <DetailRow label="EMI Amount" value={formatCurrency(payment.emiAmount)} />
                <DetailRow label="Paid Amount" value={formatCurrency(payment.paidAmount)} />
                <DetailRow label="Remaining Amount" value={formatCurrency(payment.remainingAmount)} />
              </div>
            </section>

            {/* Collector */}
            <section>
              <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                <User size={18} className="text-blue-600" />
                Collection Information
              </h3>

              <div className="rounded-lg border border-gray-200 px-4">
                <DetailRow label="Collected By" value={getPersonName(payment.collectedBy)} />
                <DetailRow label="Collector ID" value={getPersonId(payment.collectedBy)} />
                <DetailRow
                  label="Collector Email"
                  value={typeof payment.collectedBy === "object" ? payment.collectedBy.email || "N/A" : "N/A"}
                />
              </div>
            </section>

            {/* Notes */}
            {payment.notes && (
              <section>
                <h3 className="mb-2 flex items-center gap-2 font-semibold text-gray-900">
                  <FileText size={18} className="text-blue-600" />
                  Notes
                </h3>

                <div className="rounded-lg border border-gray-200 p-4 text-sm text-gray-700">
                  {payment.notes}
                </div>
              </section>
            )}

            {/* Reversal */}
            {payment.paymentStatus === "reversed" && (
              <section className="rounded-lg border border-red-200 bg-red-50 p-4">
                <h3 className="font-semibold text-red-800">
                  Payment Reversal Information
                </h3>
                <p className="mt-2 text-sm text-red-700">
                  Reversed At: {formatDate(payment.reversedAt)}
                </p>
                <p className="mt-1 text-sm text-red-700">
                  Reason: {payment.reversalReason || "N/A"}
                </p>
              </section>
            )}
          </div>
        ) : null}
      </div>

      <div className="border-t border-gray-100 p-4">
        <button
          type="button"
          onClick={onClose}
          className="w-full rounded-lg border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-700 hover:bg-gray-50"
        >
          Close
        </button>
      </div>
    </div>
  );
}
