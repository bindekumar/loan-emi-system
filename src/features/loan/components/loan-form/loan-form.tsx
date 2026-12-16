
"use client";

import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Loader2, Send, RefreshCw } from "lucide-react";

import {
  createLoanSchema,
  type CreateLoanFormValues,
} from "../../validations/loan.validation";

import { createLoan } from "../../viewmodels/loan.viewmodel";

interface LoanFormProps {
  onSuccess?: () => void;
  onCancel?: () => void;
}

interface MemberOption {
  _id: string;
  memberId: string;
  fullName: string;
  mobile: string;
  kycStatus: string;
  isActive: boolean;
  center?: {
    centerName?: string;
  } | null;
  group?: {
    groupName?: string;
  } | null;
}

interface MembersApiResponse {
  success: boolean;
  message?: string;
  members?: MemberOption[];
  pagination?: {
    totalPages?: number;
  };
}

export default function LoanForm({
  onSuccess,
  onCancel,
}: LoanFormProps) {
  const [serverError, setServerError] = useState("");
  const [members, setMembers] = useState<MemberOption[]>([]);
  const [membersLoading, setMembersLoading] = useState(true);
  const [membersError, setMembersError] = useState("");

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    reset,
  } = useForm<CreateLoanFormValues>({
    resolver: zodResolver(createLoanSchema),
    defaultValues: {
      memberId: "",
      principalAmount: 10000,
      annualInterestRate: 12,
      durationMonths: 12,
      interestType: "reducing",
      purpose: "",
    },
  });

  // FETCH VERIFIED AND ACTIVE MEMBERS
  useEffect(() => {
    let cancelled = false;

    async function fetchMembers() {
      setMembersLoading(true);
      setMembersError("");

      try {
        const allMembers: MemberOption[] = [];

        const firstResponse = await fetch(
          "/api/admin/kyc?page=1&limit=10",
          {
            method: "GET",
            cache: "no-store",
          }
        );

        const firstResult: MembersApiResponse =
          await firstResponse.json();

        if (
          !firstResponse.ok ||
          !firstResult.success ||
          !Array.isArray(firstResult.members)
        ) {
          throw new Error(
            firstResult.message || "Unable to load members."
          );
        }

        allMembers.push(...firstResult.members);

        const totalPages = Math.max(
          1,
          firstResult.pagination?.totalPages ?? 1
        );

        // FETCH REMAINING PAGES IF AVAILABLE
        for (let page = 2; page <= totalPages; page++) {
          const response = await fetch(
            `/api/admin/kyc?page=${page}&limit=100`,
            {
              method: "GET",
              cache: "no-store",
            }
          );

          const result: MembersApiResponse =
            await response.json();

          if (
            !response.ok ||
            !result.success ||
            !Array.isArray(result.members)
          ) {
            throw new Error(
              result.message || "Unable to load all members."
            );
          }

          allMembers.push(...result.members);
        }

        const eligibleMembers = allMembers.filter(
          (member) =>
            member.kycStatus === "verified" &&
            member.isActive === true
        );

        if (!cancelled) {
          setMembers(eligibleMembers);
        }
      } catch (error) {
        if (!cancelled) {
          setMembersError(
            error instanceof Error
              ? error.message
              : "Unable to load members."
          );
        }
      } finally {
        if (!cancelled) {
          setMembersLoading(false);
        }
      }
    }

    fetchMembers();

    return () => {
      cancelled = true;
    };
  }, []);

  // CREATE LOAN APPLICATION
  const onSubmit = async (values: CreateLoanFormValues) => {
    setServerError("");

    try {
      await createLoan(values);
      reset();
      onSuccess?.();
    } catch (error) {
      setServerError(
        error instanceof Error
          ? error.message
          : "Unable to create loan application."
      );
    }
  };

  const inputClass =
    "mt-1.5 w-full rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-800 outline-none transition focus:border-blue-500 focus:ring-2 focus:ring-blue-100 disabled:cursor-not-allowed disabled:bg-slate-100";

  const labelClass =
    "block text-sm font-medium text-slate-700";

  return (
    <form
      onSubmit={handleSubmit(onSubmit)}
      className="space-y-5"
    >
      <div>
        <h2 className="text-xl font-semibold text-slate-900">
          New Loan Application
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Select a verified member and enter the loan details.
        </p>
      </div>

      {serverError && (
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700"
        >
          {serverError}
        </div>
      )}

      {/* MEMBER DROPDOWN */}
      <div>
        <label className={labelClass}>
          Select Member
        </label>

        <select
          {...register("memberId")}
          disabled={membersLoading || members.length === 0}
          className={inputClass}
        >
          <option value="">
            {membersLoading
              ? "Loading members..."
              : members.length === 0
                ? "No verified active members available"
                : "-- Select Member ID --"}
          </option>

          {members.map((member) => (
            <option
              key={member._id}
              value={member._id}
            >
              {member.memberId} - {member.fullName} (
              {member.mobile})
            </option>
          ))}
        </select>

        {membersLoading && (
          <p className="mt-1.5 flex items-center gap-2 text-xs text-slate-500">
            <Loader2 className="h-3.5 w-3.5 animate-spin" />
            Loading verified members...
          </p>
        )}

        {membersError && (
          <div className="mt-2 flex items-center justify-between gap-2 rounded-lg bg-red-50 px-3 py-2 text-xs text-red-600">
            <span>{membersError}</span>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex shrink-0 items-center gap-1 font-semibold"
            >
              <RefreshCw className="h-3 w-3" />
              Retry
            </button>
          </div>
        )}

        {!membersLoading && !membersError && members.length > 0 && (
          <p className="mt-1.5 text-xs text-green-700">
            {members.length} verified active member(s) available.
          </p>
        )}

        {errors.memberId && (
          <p className="mt-1 text-xs text-red-600">
            {errors.memberId.message}
          </p>
        )}
      </div>

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <label className={labelClass}>
            Loan Amount (₹)
          </label>
          <input
            type="number"
            min="1000"
            {...register("principalAmount", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          {errors.principalAmount && (
            <p className="mt-1 text-xs text-red-600">
              {errors.principalAmount.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>
            Annual Interest Rate (%)
          </label>
          <input
            type="number"
            min="0"
            max="100"
            step="0.01"
            {...register("annualInterestRate", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          {errors.annualInterestRate && (
            <p className="mt-1 text-xs text-red-600">
              {errors.annualInterestRate.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>
            Duration (Months)
          </label>
          <input
            type="number"
            min="1"
            max="120"
            {...register("durationMonths", {
              valueAsNumber: true,
            })}
            className={inputClass}
          />
          {errors.durationMonths && (
            <p className="mt-1 text-xs text-red-600">
              {errors.durationMonths.message}
            </p>
          )}
        </div>

        <div>
          <label className={labelClass}>
            Interest Type
          </label>
          <select
            {...register("interestType")}
            className={inputClass}
          >
            <option value="reducing">
              Reducing Balance
            </option>
            <option value="flat">
              Flat Interest
            </option>
          </select>
          {errors.interestType && (
            <p className="mt-1 text-xs text-red-600">
              {errors.interestType.message}
            </p>
          )}
        </div>
      </div>

      <div>
        <label className={labelClass}>
          Loan Purpose
        </label>
        <textarea
          {...register("purpose")}
          rows={3}
          placeholder="Enter reason for taking the loan..."
          className={inputClass}
        />
        {errors.purpose && (
          <p className="mt-1 text-xs text-red-600">
            {errors.purpose.message}
          </p>
        )}
      </div>

      <div className="flex flex-col-reverse gap-3 border-t border-slate-100 pt-4 sm:flex-row sm:justify-end">
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            disabled={isSubmitting}
            className="rounded-xl border border-slate-200 px-5 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:opacity-50"
          >
            Cancel
          </button>
        )}

        <button
          type="submit"
          disabled={
            isSubmitting ||
            membersLoading ||
            members.length === 0 ||
            Boolean(membersError)
          }
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isSubmitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              Submitting...
            </>
          ) : (
            <>
              <Send className="h-4 w-4" />
              Submit Application
            </>
          )}
        </button>
      </div>
    </form>
  );
}
