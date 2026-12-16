
"use client";

import { useState } from "react";
import {
  Plus,
  X,
  CreditCard,
  Receipt,
  Eye,
  Loader2,
  AlertCircle,
} from "lucide-react";

import PaymentList from "@/src/features/payment/components/payment-list/payment-list";
import PaymentForm from "@/src/features/payment/components/payment-form/payment-form";
import PaymentDetails from "@/src/features/payment/components/payment-details/payment-details";
import PaymentReceipt from "@/src/features/payment/components/payment-receipt/payment-receipt";

interface ReceiptPerson {
  _id?: string;
  memberId?: string;
  fullName?: string;
  mobile?: string;
  name?: string;
  email?: string;
}

interface ReceiptLoan {
  _id?: string;
  loanId?: string;
}

interface ReceiptEMI {
  _id?: string;
  emiId?: string;
  installmentNumber?: number;
  dueDate?: string;
}

interface ReceiptPaymentData {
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
  member: ReceiptPerson | string;
  loan: ReceiptLoan | string;
  emi: ReceiptEMI | string;
  collectedBy: ReceiptPerson | string;
}

export default function PaymentsPage() {
  const [showPaymentForm, setShowPaymentForm] = useState(false);
  const [selectedPaymentId, setSelectedPaymentId] = useState("");
  const [receiptPayment, setReceiptPayment] =
    useState<ReceiptPaymentData | null>(null);

  const [refreshKey, setRefreshKey] = useState(0);
  const [loadingReceipt, setLoadingReceipt] = useState(false);
  const [receiptError, setReceiptError] = useState("");

  const handlePaymentSuccess = () => {
    setShowPaymentForm(false);
    setRefreshKey((current) => current + 1);
  };

  const handleViewPayment = (paymentId: string) => {
    setSelectedPaymentId(paymentId);
    setReceiptPayment(null);
    setReceiptError("");
  };

  const handleCloseDetails = () => {
    setSelectedPaymentId("");
    setReceiptPayment(null);
    setReceiptError("");
  };

  const handleOpenReceipt = async () => {
    if (!selectedPaymentId) return;

    try {
      setLoadingReceipt(true);
      setReceiptError("");

      const response = await fetch(
        `/api/admin/payments/${encodeURIComponent(selectedPaymentId)}`,
        {
          method: "GET",
          credentials: "include",
          cache: "no-store",
        }
      );

      const result = await response.json();

      if (!response.ok || !result.success || !result.payment) {
        throw new Error(
          result.message || "Unable to load payment receipt."
        );
      }

      setReceiptPayment(result.payment as ReceiptPaymentData);
    } catch (error) {
      setReceiptError(
        error instanceof Error
          ? error.message
          : "Unable to load payment receipt."
      );
    } finally {
      setLoadingReceipt(false);
    }
  };

  const handleCloseReceipt = () => {
    setReceiptPayment(null);
    setReceiptError("");
  };

  return (
    <div className="min-h-screen space-y-6 bg-gray-50 p-4 sm:p-6 lg:p-8">
      {/* Page Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-100 p-3 text-blue-700">
              <CreditCard size={25} />
            </div>

            <div>
              <h1 className="text-2xl font-bold text-gray-900">
                Payments & Collection
              </h1>

              <p className="mt-1 text-sm text-gray-500">
                Manage EMI collections, payment records and receipts.
              </p>
            </div>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowPaymentForm(true)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-blue-700"
        >
          <Plus size={19} />
          Collect Payment
        </button>
      </div>

      {/* Quick Information */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-blue-50 p-3 text-blue-600">
              <CreditCard size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Payment Management
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                EMI Collection
              </p>
            </div>
          </div>
        </div>

        <div className="rounded-xl border border-gray-200 bg-white p-5">
          <div className="flex items-center gap-3">
            <div className="rounded-lg bg-green-50 p-3 text-green-600">
              <Receipt size={22} />
            </div>

            <div>
              <p className="text-sm text-gray-500">
                Receipt Management
              </p>
              <p className="mt-1 font-semibold text-gray-900">
                View & Print Receipts
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Payment List */}
      <div className="rounded-xl border border-gray-200 bg-white p-4 sm:p-6">
        <PaymentList
          onView={handleViewPayment}
          refreshKey={refreshKey}
        />
      </div>

      {/* Payment Collection Modal */}
      {showPaymentForm && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-6">
          <div className="relative my-4 w-full max-w-xl">
            <button
              type="button"
              onClick={() => setShowPaymentForm(false)}
              className="absolute -right-2 -top-2 z-10 rounded-full bg-white p-2 text-gray-600 shadow-md hover:bg-gray-100"
              aria-label="Close payment form"
            >
              <X size={20} />
            </button>

            <PaymentForm
              onSuccess={handlePaymentSuccess}
              onClose={() => setShowPaymentForm(false)}
            />
          </div>
        </div>
      )}

      {/* Payment Details Modal */}
      {selectedPaymentId && !receiptPayment && (
        <div className="fixed inset-0 z-50 flex items-start justify-center overflow-y-auto bg-black/50 p-3 sm:items-center sm:p-6">
          <div className="my-4 w-full max-w-3xl space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl bg-white p-3 shadow-sm">
              <div className="flex items-center gap-2">
                <Eye size={19} className="text-blue-600" />
                <span className="font-semibold text-gray-900">
                  Payment Actions
                </span>
              </div>

              <button
                type="button"
                onClick={handleOpenReceipt}
                disabled={loadingReceipt}
                className="inline-flex items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-700 disabled:opacity-50"
              >
                {loadingReceipt ? (
                  <Loader2 size={17} className="animate-spin" />
                ) : (
                  <Receipt size={17} />
                )}
                Print Receipt
              </button>
            </div>

            {receiptError && (
              <div className="flex items-center gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                <AlertCircle size={18} />
                {receiptError}
              </div>
            )}

            <PaymentDetails
              paymentId={selectedPaymentId}
              onClose={handleCloseDetails}
            />
          </div>
        </div>
      )}

      {/* Payment Receipt Modal */}
      {receiptPayment && (
        <div className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-black/60 p-3 sm:p-6">
          <div className="my-4 w-full max-w-2xl">
            <PaymentReceipt
              payment={receiptPayment}
              onClose={handleCloseReceipt}
            />
          </div>
        </div>
      )}
    </div>
  );
}
