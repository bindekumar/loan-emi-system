
"use client";

import { useEffect, useMemo, useState, type FormEvent } from "react";
import {
  IndianRupee,
  Loader2,
  X,
  CreditCard,
  RefreshCw,
} from "lucide-react";

type PaymentMethod = "cash" | "upi" | "bank_transfer" | "cheque";

interface EMIReference {
  _id?: string;
  memberId?: string;
  fullName?: string;
  name?: string;
  mobile?: string;
  loanId?: string;
}

interface EMIOption {
  _id: string;
  emiId: string;
  installmentNumber: number;
  emiAmount: number;
  paidAmount: number;
  outstandingAmount: number;
  dueDate?: string;
  status: "pending" | "partial";
  member: EMIReference | string;
  loan: EMIReference | string;
}

interface MemberOption {
  key: string;
  name: string;
  memberId: string;
  mobile: string;
}

interface PaymentFormProps {
  emiId?: string;
  emiAmount?: number;
  outstandingAmount?: number;
  memberName?: string;
  onSuccess?: () => void;
  onClose?: () => void;
}

const getLocalDate = () => {
  const date = new Date();
  return date.toLocaleDateString("en-CA");
};

const formatCurrency = (amount: number) =>
  new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 2,
  }).format(amount);

const getReferenceName = (reference: EMIReference | string): string => {
  if (typeof reference === "string") return reference;

  return (
    reference.fullName ||
    reference.name ||
    reference.memberId ||
    reference._id ||
    "N/A"
  );
};

const getMemberKey = (member: EMIReference | string): string => {
  if (typeof member === "string") return member;

  return member._id || member.memberId || "";
};

const getMemberDetails = (member: EMIReference | string): MemberOption => {
  if (typeof member === "string") {
    return {
      key: member,
      name: member,
      memberId: member,
      mobile: "",
    };
  }

  return {
    key: getMemberKey(member),
    name: member.fullName || member.name || "Unknown Member",
    memberId: member.memberId || member._id || "",
    mobile: member.mobile || "",
  };
};

const getMemberName = (emi: EMIOption) =>
  getReferenceName(emi.member);

const getLoanId = (emi: EMIOption) =>
  getReferenceName(emi.loan);

export default function PaymentForm({
  emiId: initialEmiId,
  emiAmount: initialEmiAmount,
  outstandingAmount: initialOutstandingAmount,
  memberName,
  onSuccess,
  onClose,
}: PaymentFormProps) {
  const [emis, setEmis] = useState<EMIOption[]>([]);
  const [selectedMemberId, setSelectedMemberId] = useState("");
  const [selectedEmiId, setSelectedEmiId] = useState(initialEmiId || "");

  const [loadingEMIs, setLoadingEMIs] = useState(true);
  const [emiError, setEmiError] = useState("");

  const [amount, setAmount] = useState(
    String(initialOutstandingAmount ?? "")
  );

  const [paymentMethod, setPaymentMethod] =
    useState<PaymentMethod>("cash");

  const [transactionReference, setTransactionReference] = useState("");
  const [paymentDate, setPaymentDate] = useState(getLocalDate());
  const [notes, setNotes] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const fetchEMIs = async () => {
    try {
      setLoadingEMIs(true);
      setEmiError("");

      const [pendingResponse, partialResponse] = await Promise.all([
        fetch("/api/admin/emi?page=1&limit=100&status=pending", {
          credentials: "include",
          cache: "no-store",
        }),
        fetch("/api/admin/emi?page=1&limit=100&status=partial", {
          credentials: "include",
          cache: "no-store",
        }),
      ]);

      const [pendingResult, partialResult] = await Promise.all([
        pendingResponse.json(),
        partialResponse.json(),
      ]);

      if (!pendingResponse.ok || !pendingResult.success) {
        throw new Error(
          pendingResult.message || "Unable to fetch pending EMIs."
        );
      }

      if (!partialResponse.ok || !partialResult.success) {
        throw new Error(
          partialResult.message || "Unable to fetch partial EMIs."
        );
      }

      const allEMIs: EMIOption[] = [
        ...(pendingResult.emis || []),
        ...(partialResult.emis || []),
      ];

      const validEMIs = allEMIs.filter(
        (emi) =>
          emi._id &&
          emi.emiId &&
          getMemberKey(emi.member) &&
          Number(emi.outstandingAmount) > 0
      );

      setEmis(validEMIs);

      if (initialEmiId) {
        const initialEMI = validEMIs.find(
          (emi) => emi._id === initialEmiId
        );

        if (initialEMI) {
          setSelectedMemberId(getMemberKey(initialEMI.member));
          setSelectedEmiId(initialEMI._id);
          setAmount(String(initialEMI.outstandingAmount));
        }
      } else {
        setSelectedMemberId("");
        setSelectedEmiId("");
        setAmount("");
      }
    } catch (err) {
      setEmiError(
        err instanceof Error
          ? err.message
          : "Unable to load EMI records."
      );
    } finally {
      setLoadingEMIs(false);
    }
  };

  useEffect(() => {
    void fetchEMIs();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const members = useMemo(() => {
    const memberMap = new Map<string, MemberOption>();

    emis.forEach((emi) => {
      const details = getMemberDetails(emi.member);

      if (details.key && !memberMap.has(details.key)) {
        memberMap.set(details.key, details);
      }
    });

    return Array.from(memberMap.values()).sort((a, b) =>
      a.name.localeCompare(b.name)
    );
  }, [emis]);

  const filteredEMIs = useMemo(
    () =>
      emis.filter(
        (emi) => getMemberKey(emi.member) === selectedMemberId
      ),
    [emis, selectedMemberId]
  );

  const selectedEmi = useMemo(
    () => filteredEMIs.find((emi) => emi._id === selectedEmiId),
    [filteredEMIs, selectedEmiId]
  );

  const currentEmiAmount =
    selectedEmi?.emiAmount ?? initialEmiAmount ?? 0;

  const currentOutstandingAmount =
    selectedEmi?.outstandingAmount ??
    initialOutstandingAmount ??
    0;

  const currentMemberName = selectedEmi
    ? getMemberName(selectedEmi)
    : memberName || "";

  const numericAmount = Number(amount);

  const isValidAmount =
    Number.isFinite(numericAmount) &&
    numericAmount > 0 &&
    numericAmount <= currentOutstandingAmount &&
    Math.round(numericAmount * 100) === numericAmount * 100;

  const handleMemberChange = (memberId: string) => {
    setSelectedMemberId(memberId);
    setSelectedEmiId("");
    setAmount("");
    setError("");
    setSuccess("");
  };

  const handleEMIChange = (id: string) => {
    const emi = filteredEMIs.find((item) => item._id === id);

    setSelectedEmiId(id);
    setAmount(emi ? String(emi.outstandingAmount) : "");
    setError("");
    setSuccess("");
  };

  const handleSubmit = async (
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();

    setError("");
    setSuccess("");

    if (!selectedMemberId) {
      setError("Please select a member.");
      return;
    }

    if (!selectedEmiId || !selectedEmi) {
      setError("Please select an EMI.");
      return;
    }

    if (!isValidAmount) {
      setError(
        "Please enter a valid amount within the outstanding balance."
      );
      return;
    }

    if (
      paymentMethod !== "cash" &&
      !transactionReference.trim()
    ) {
      setError(
        "Transaction reference is required for this payment method."
      );
      return;
    }

    try {
      setLoading(true);

      const response = await fetch("/api/admin/payments", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          emiId: selectedEmiId,
          amount: numericAmount,
          paymentMethod,
          transactionReference:
            transactionReference.trim() || undefined,
          paymentDate: paymentDate
            ? new Date(`${paymentDate}T12:00:00`).toISOString()
            : undefined,
          notes: notes.trim() || undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok || !result.success) {
        throw new Error(
          result.message || "Payment collection failed."
        );
      }

      setSuccess("Payment collected successfully.");

      await fetchEMIs();

      setTransactionReference("");
      setNotes("");

      onSuccess?.();
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Something went wrong."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full max-w-xl rounded-xl border border-gray-200 bg-white shadow-sm">
      <div className="flex items-center justify-between border-b border-gray-100 p-5">
        <div>
          <h2 className="text-lg font-bold text-gray-900">
            Collect EMI Payment
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Select a member, choose their EMI and collect payment.
          </p>
        </div>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            disabled={loading}
            className="rounded-lg p-2 text-gray-500 hover:bg-gray-100 disabled:opacity-50"
          >
            <X size={20} />
          </button>
        )}
      </div>

      <form onSubmit={handleSubmit} className="space-y-5 p-5">
        {/* Member Selection */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Select Member *
          </label>

          {loadingEMIs ? (
            <div className="flex items-center gap-2 rounded-lg border border-gray-200 p-3 text-sm text-gray-500">
              <Loader2 size={18} className="animate-spin" />
              Loading members...
            </div>
          ) : (
            <select
              required
              value={selectedMemberId}
              onChange={(event) =>
                handleMemberChange(event.target.value)
              }
              disabled={loading || members.length === 0}
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            >
              <option value="">Choose a member</option>
              {members.map((member) => (
                <option key={member.key} value={member.key}>
                  {member.name}
                  {member.memberId ? ` | ${member.memberId}` : ""}
                  {member.mobile ? ` | ${member.mobile}` : ""}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* EMI Selection */}
        <div>
          <div className="mb-2 flex items-center justify-between">
            <label className="block text-sm font-medium text-gray-700">
              Select Pending / Partial EMI *
            </label>

            <button
              type="button"
              onClick={() => void fetchEMIs()}
              disabled={loadingEMIs || loading}
              className="flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 disabled:opacity-50"
            >
              <RefreshCw
                size={13}
                className={loadingEMIs ? "animate-spin" : ""}
              />
              Refresh
            </button>
          </div>

          {emiError ? (
            <div className="rounded-lg border border-red-200 bg-red-50 p-3">
              <p className="text-sm text-red-700">{emiError}</p>
              <button
                type="button"
                onClick={() => void fetchEMIs()}
                className="mt-2 text-sm font-semibold text-blue-600 hover:underline"
              >
                Try Again
              </button>
            </div>
          ) : !loadingEMIs && !selectedMemberId ? (
            <p className="rounded-lg border border-gray-200 bg-gray-50 p-3 text-sm text-gray-500">
              Please select a member first.
            </p>
          ) : !loadingEMIs && filteredEMIs.length === 0 ? (
            <p className="rounded-lg border border-amber-200 bg-amber-50 p-3 text-sm text-amber-700">
              No pending or partial EMIs available for this member.
            </p>
          ) : (
            <select
              required
              value={selectedEmiId}
              onChange={(event) =>
                handleEMIChange(event.target.value)
              }
              disabled={
                loading ||
                loadingEMIs ||
                !selectedMemberId ||
                filteredEMIs.length === 0
              }
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500 disabled:bg-gray-50"
            >
              <option value="">Choose an EMI</option>
              {filteredEMIs.map((emi) => (
                <option key={emi._id} value={emi._id}>
                  {emi.emiId} | Installment #{emi.installmentNumber} |
                  {" "}{formatCurrency(emi.outstandingAmount)} |
                  {" "}{emi.status.toUpperCase()}
                </option>
              ))}
            </select>
          )}
        </div>

        {/* Selected EMI Details */}
        {selectedEmi && (
          <div className="rounded-lg border border-gray-200 p-4">
            <div className="mb-3 flex items-center justify-between">
              <h3 className="text-sm font-semibold text-gray-800">
                Selected EMI Details
              </h3>
              <span
                className={`rounded-full px-2.5 py-1 text-xs font-semibold ${
                  selectedEmi.status === "partial"
                    ? "bg-amber-100 text-amber-700"
                    : "bg-blue-100 text-blue-700"
                }`}
              >
                {selectedEmi.status.toUpperCase()}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="rounded-lg bg-gray-50 p-3">
                <p className="text-xs text-gray-500">EMI Amount</p>
                <p className="mt-1 font-semibold text-gray-900">
                  {formatCurrency(currentEmiAmount)}
                </p>
              </div>

              <div className="rounded-lg bg-blue-50 p-3">
                <p className="text-xs text-blue-600">
                  Outstanding Amount
                </p>
                <p className="mt-1 font-bold text-blue-700">
                  {formatCurrency(currentOutstandingAmount)}
                </p>
              </div>
            </div>

            <div className="mt-3 space-y-2 text-sm">
              <div className="flex justify-between gap-2">
                <span className="text-gray-500">EMI ID</span>
                <span className="font-medium text-gray-900">
                  {selectedEmi.emiId}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Member</span>
                <span className="text-right font-medium text-gray-900">
                  {getMemberName(selectedEmi)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Loan ID</span>
                <span className="font-medium text-gray-900">
                  {getLoanId(selectedEmi)}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-gray-500">Already Paid</span>
                <span className="font-medium text-gray-900">
                  {formatCurrency(selectedEmi.paidAmount)}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Payment Amount */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Payment Amount (₹) *
          </label>

          <div className="relative">
            <IndianRupee
              size={18}
              className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              type="number"
              min="0.01"
              max={currentOutstandingAmount}
              step="0.01"
              required
              value={amount}
              onChange={(event) => setAmount(event.target.value)}
              disabled={!selectedEmi || loading}
              className="w-full rounded-lg border border-gray-200 py-3 pl-10 pr-3 text-lg font-semibold outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:bg-gray-50"
              placeholder="Enter amount"
            />
          </div>

          <div className="mt-2 flex justify-between text-xs text-gray-500">
            <span>
              Maximum: {formatCurrency(currentOutstandingAmount)}
            </span>
            <button
              type="button"
              onClick={() =>
                setAmount(String(currentOutstandingAmount))
              }
              disabled={!selectedEmi || loading}
              className="font-semibold text-blue-600 hover:underline disabled:opacity-50"
            >
              Pay Full Amount
            </button>
          </div>
        </div>

        {/* Payment Method */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Payment Method *
          </label>
          <select
            required
            value={paymentMethod}
            onChange={(event) =>
              setPaymentMethod(event.target.value as PaymentMethod)
            }
            disabled={loading}
            className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          >
            <option value="cash">Cash</option>
            <option value="upi">UPI</option>
            <option value="bank_transfer">Bank Transfer</option>
            <option value="cheque">Cheque</option>
          </select>
        </div>

        {/* Transaction Reference */}
        {paymentMethod !== "cash" && (
          <div>
            <label className="mb-2 block text-sm font-medium text-gray-700">
              Transaction Reference *
            </label>
            <input
              type="text"
              required
              maxLength={100}
              value={transactionReference}
              onChange={(event) =>
                setTransactionReference(event.target.value)
              }
              disabled={loading}
              placeholder="Enter transaction reference"
              className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
            />
          </div>
        )}

        {/* Payment Date */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Payment Date *
          </label>
          <input
            type="date"
            required
            value={paymentDate}
            onChange={(event) => setPaymentDate(event.target.value)}
            max={getLocalDate()}
            disabled={loading}
            className="w-full rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {/* Notes */}
        <div>
          <label className="mb-2 block text-sm font-medium text-gray-700">
            Notes
          </label>
          <textarea
            rows={3}
            maxLength={500}
            value={notes}
            onChange={(event) => setNotes(event.target.value)}
            disabled={loading}
            placeholder="Optional payment notes..."
            className="w-full resize-none rounded-lg border border-gray-200 px-3 py-3 text-sm outline-none focus:border-blue-500"
          />
        </div>

        {error && (
          <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
            {error}
          </div>
        )}

        {success && (
          <div className="rounded-lg border border-green-200 bg-green-50 p-3 text-sm text-green-700">
            {success}
          </div>
        )}

        <button
          type="submit"
          disabled={
            loading ||
            loadingEMIs ||
            !selectedEmi ||
            !isValidAmount
          }
          className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 py-3 font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Processing Payment...
            </>
          ) : (
            <>
              <CreditCard size={18} />
              Collect{" "}
              {isValidAmount
                ? formatCurrency(numericAmount)
                : formatCurrency(0)}
            </>
          )}
        </button>
      </form>
    </div>
  );
}
