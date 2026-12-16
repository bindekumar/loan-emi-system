
"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  Eye,
  EyeOff,
  Fingerprint,
  Landmark,
  LockKeyhole,
  Mail,
  ShieldCheck,
  Sparkles,
} from "lucide-react";

import { useLoginViewModel } from "../../../src/features/auth/viewmodels/login.viewmodel";

export default function LoginPage() {
  const { form, onSubmit, serverError, isSubmitting } =
    useLoginViewModel();

  const [showPassword, setShowPassword] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
  } = form;

  return (
    <main className="relative min-h-screen overflow-hidden bg-[#f5f7fb] text-slate-800 lg:h-dvh lg:min-h-0 lg:overflow-hidden">
      {/* Background decoration */}
      <div className="pointer-events-none absolute -left-40 -top-40 h-96 w-96 rounded-full bg-blue-200/30 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-40 -right-40 h-96 w-96 rounded-full bg-amber-100/40 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen max-w-[1600px] items-center justify-center p-3 sm:p-5 lg:h-full lg:min-h-0 lg:p-5">
        <div className="grid w-full max-w-6xl overflow-hidden rounded-[24px] bg-white shadow-[0_20px_60px_rgba(15,35,65,0.10)] lg:h-full lg:min-h-0 lg:grid-cols-2">

          {/* LEFT BRAND PANEL */}
          <section className="relative hidden overflow-hidden bg-[#102b4e] p-8 text-white lg:flex lg:flex-col lg:justify-between xl:p-10">
            {/* Decorative circles */}
            <div className="absolute -right-28 -top-28 h-80 w-80 rounded-full border border-white/10" />
            <div className="absolute -right-16 -top-16 h-56 w-56 rounded-full border border-white/10" />
            <div className="absolute -bottom-36 -left-28 h-96 w-96 rounded-full bg-[#d7b66d]/10 blur-2xl" />

            <div className="relative z-10">
              {/* Brand */}
              <div className="flex items-center gap-3">
                <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-[#e7c77e]/40 bg-white/10 text-[#e7c77e]">
                  <Landmark size={26} strokeWidth={1.6} />
                </div>

                <div>
                  <h1 className="text-lg font-bold tracking-wide">
                    ASPANDANA
                  </h1>
                  <p className="mt-0.5 text-[9px] font-semibold tracking-[0.28em] text-[#e7c77e]">
                    FINANCE PVT. LTD.
                  </p>
                </div>
              </div>

              {/* Main content */}
              <div className="mt-12 max-w-md">
                <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-[#e7c77e]/30 bg-white/5 px-3 py-1.5 text-[10px] font-medium text-[#f0dba9]">
                  <Sparkles size={13} />
                  YOUR FINANCIAL PARTNER
                </div>

                <h2 className="text-3xl font-semibold leading-[1.2] tracking-tight xl:text-4xl">
                  Smarter Finance.
                  <span className="mt-1 block text-[#e7c77e]">
                    Better Future.
                  </span>
                </h2>

                <p className="mt-4 max-w-sm text-[13px] leading-6 text-blue-100/75">
                  A secure and reliable platform to manage your financial
                  operations, staff activities and loan management process.
                </p>
              </div>

              {/* Feature cards */}
              <div className="mt-9 grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                  <ShieldCheck className="mb-3 text-[#e7c77e]" size={22} />
                  <h3 className="text-[13px] font-semibold">
                    Secure Access
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-5 text-blue-100/60">
                    Protected account authentication.
                  </p>
                </div>

                <div className="rounded-xl border border-white/10 bg-white/[0.06] p-4 backdrop-blur-sm">
                  <Fingerprint className="mb-3 text-[#e7c77e]" size={22} />
                  <h3 className="text-[13px] font-semibold">
                    Smart Management
                  </h3>
                  <p className="mt-1.5 text-[11px] leading-5 text-blue-100/60">
                    Simple and efficient operations.
                  </p>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-4 text-[10px] text-blue-100/50">
              <span>© 2026 Aspandana Finance Pvt Ltd.</span>
              <span>Bihar Sharif Branch</span>
            </div>
          </section>

          {/* RIGHT LOGIN PANEL */}
          <section className="flex flex-col justify-center px-6 py-8 sm:px-10 lg:min-h-0 lg:px-10 lg:py-6 xl:px-14">

            {/* Mobile branding */}
            <div className="mb-8 flex items-center gap-3 lg:hidden">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#102b4e] text-[#e7c77e]">
                <Landmark size={23} />
              </div>

              <div>
                <h1 className="text-base font-extrabold tracking-wide text-[#102b4e]">
                  ASPANDANA
                </h1>
                <p className="text-[9px] font-bold tracking-[0.2em] text-[#b38c42]">
                  FINANCE PVT. LTD.
                </p>
              </div>
            </div>

            <div className="mx-auto w-full max-w-md">

              {/* Heading */}
              <div className="mb-6">
                <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-[#102b4e]/[0.07] text-[#102b4e]">
                  <LockKeyhole size={20} />
                </div>

                <p className="mb-1.5 text-[10px] font-bold uppercase tracking-[0.2em] text-[#b38c42]">
                  Welcome Back
                </p>

                <h2 className="text-2xl font-bold tracking-tight text-[#142c49] sm:text-3xl">
                  Sign in to your
                  <span className="block">account</span>
                </h2>

                <p className="mt-2 text-[13px] leading-5 text-slate-500">
                  Enter your registered credentials to access your
                  finance management portal.
                </p>
              </div>

              {/* Login form */}
              <form
                onSubmit={handleSubmit(onSubmit)}
                className="space-y-4"
              >
                {/* Email */}
                <div>
                  <label
                    htmlFor="email"
                    className="mb-1.5 block text-[13px] font-semibold text-slate-700"
                  >
                    Email Address
                  </label>

                  <div className="relative">
                    <Mail
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="email"
                      type="email"
                      autoComplete="email"
                      placeholder="Enter your email address"
                      {...register("email")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-4 text-[13px] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#b38c42] focus:bg-white focus:ring-4 focus:ring-[#b38c42]/10"
                    />
                  </div>

                  {errors.email && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.email.message}
                    </p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label
                    htmlFor="password"
                    className="mb-1.5 block text-[13px] font-semibold text-slate-700"
                  >
                    Password
                  </label>

                  <div className="relative">
                    <LockKeyhole
                      size={17}
                      className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400"
                    />

                    <input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      autoComplete="current-password"
                      placeholder="Enter your password"
                      {...register("password")}
                      className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-11 pr-12 text-[13px] outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-[#b38c42] focus:bg-white focus:ring-4 focus:ring-[#b38c42]/10"
                    />

                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      aria-label={
                        showPassword ? "Hide password" : "Show password"
                      }
                      className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 transition hover:text-[#102b4e]"
                    >
                      {showPassword ? (
                        <EyeOff size={18} />
                      ) : (
                        <Eye size={18} />
                      )}
                    </button>
                  </div>

                  {errors.password && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.password.message}
                    </p>
                  )}
                </div>

                {/* Server error */}
                {serverError && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-[13px] text-red-700"
                  >
                    {serverError}
                  </div>
                )}

                {/* Submit */}
                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="group flex h-12 w-full items-center justify-center gap-3 rounded-xl bg-[#102b4e] px-6 text-[13px] font-bold text-white shadow-lg shadow-[#102b4e]/15 transition-all hover:-translate-y-0.5 hover:bg-[#193d68] hover:shadow-xl hover:shadow-[#102b4e]/20 disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
                >
                  {isSubmitting ? (
                    <>
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/30 border-t-white" />
                      Signing in...
                    </>
                  ) : (
                    <>
                      Sign In to Portal
                      <ArrowRight
                        size={17}
                        className="transition-transform group-hover:translate-x-1"
                      />
                    </>
                  )}
                </button>
              </form>

              {/* Registration */}
              <div className="mt-6 rounded-xl border border-slate-200 bg-slate-50/70 p-3.5 text-center">
                <p className="text-[13px] text-slate-600">
                  New staff member?
                </p>

                <Link
                  href="/register"
                  className="mt-1.5 inline-flex items-center gap-2 text-[13px] font-bold text-[#102b4e] transition hover:text-[#b38c42]"
                >
                  Create your staff account
                  <ArrowRight size={15} />
                </Link>
              </div>

              {/* Security note */}
              <div className="mt-5 flex items-start justify-center gap-2 text-center text-[11px] leading-5 text-slate-400">
                <ShieldCheck
                  size={14}
                  className="mt-0.5 shrink-0 text-emerald-600"
                />
                <p>
                  Your account is protected with secure authentication.
                  Staff access requires administrator approval.
                </p>
              </div>
            </div>

            {/* Mobile footer */}
            <div className="mt-8 text-center text-[10px] text-slate-400 lg:hidden">
              © 2026 Aspandana Finance Pvt Ltd. · Bihar Sharif Branch
            </div>
          </section>
        </div>
      </div>
    </main>
  );
}
