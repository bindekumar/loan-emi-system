
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import {
  LayoutDashboard,
  Users,
  UserRound,
  HandCoins,
  CreditCard,
  Receipt,
  BarChart3,
  Settings,
  LogOut,
  Building2,
  X,
  MapPin,
  Map,
  Landmark,
  Network,
  FileCheck,
  Wallet,
} from "lucide-react";

interface AdminSidebarProps {
  onClose?: () => void;
}

const navigation = [
  {
    title: "OVERVIEW",
    items: [
      {
        label: "Dashboard",
        href: "/admin/dashboard",
        icon: LayoutDashboard,
      },
    ],
  },
  {
    title: "ORGANIZATION",
    items: [
      {
        label: "Branch Management",
        href: "/admin/branches",
        icon: Building2,
      },
      {
        label: "Village Management",
        href: "/admin/villages",
        icon: MapPin,
      },
      {
        label: "Center Management",
        href: "/admin/centers",
        icon: Landmark,
      },
      {
        label: "Group Management",
        href: "/admin/groups",
        icon: Network,
      },
    ],
  },
  {
    title: "CUSTOMER MANAGEMENT",
    items: [
      {
        label: "Staff Management",
        href: "/admin/staff",
        icon: Users,
      },
      {
        label: "KYC Management",
        href: "/admin/kyc",
        icon: FileCheck,
      },
    ],
  },
  {
    title: "FINANCIAL MANAGEMENT",
    items: [
      {
        label: "Loan Management",
        href: "/admin/loans",
        icon: HandCoins,
      },
      {
        label: "EMI Management",
        href: "/admin/emi",
        icon: CreditCard,
      },
      {
        label: "Payments & Collection",
        href: "/admin/payments",
        icon: Wallet,
      },
    ],
  },
  {
    title: "ANALYTICS",
    items: [
      {
        label: "Reports & Analytics",
        href: "/admin/reports",
        icon: BarChart3,
      },
    ],
  },
  {
    title: "SYSTEM",
    items: [
      {
        label: "Settings",
        href: "/admin/settings",
        icon: Settings,
      },
    ],
  },
];

export default function AdminSidebar({
  onClose,
}: AdminSidebarProps) {
  const pathname = usePathname();

  const isItemActive = (href: string) => {
    if (href === "/admin/dashboard") {
      return pathname === href;
    }

    return pathname === href || pathname.startsWith(`${href}/`);
  };

  return (
    <aside className="flex h-full w-[270px] shrink-0 flex-col border-r border-slate-200 bg-white">
      {/* BRAND HEADER */}
      <div className="flex h-[76px] shrink-0 items-center justify-between border-b border-slate-100 px-6">
        <Link
          href="/admin/dashboard"
          className="flex items-center gap-3"
          onClick={onClose}
        >
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#14243A] text-white">
            <Building2 size={21} />
          </div>

          <div>
            <p className="text-[15px] font-bold tracking-tight text-slate-900">
              Aspandana Finance
            </p>

            <p className="mt-0.5 text-[10px] font-semibold uppercase tracking-[2px] text-slate-400">
              Admin Portal
            </p>
          </div>
        </Link>

        {onClose && (
          <button
            type="button"
            onClick={onClose}
            aria-label="Close sidebar"
            className="rounded-lg p-2 text-slate-500 transition-colors hover:bg-slate-100 lg:hidden"
          >
            <X size={20} />
          </button>
        )}
      </div>

      {/* NAVIGATION */}
      <nav className="flex-1 space-y-7 overflow-y-auto px-4 py-7">
        {navigation.map((group) => (
          <div key={group.title}>
            <p className="mb-3 px-3 text-[10px] font-bold tracking-[1.8px] text-slate-400">
              {group.title}
            </p>

            <div className="space-y-1">
              {group.items.map((item) => {
                const Icon = item.icon;
                const isActive = isItemActive(item.href);

                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={onClose}
                    aria-current={isActive ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[13px] font-semibold transition-colors ${
                      isActive
                        ? "bg-[#14243A] text-white shadow-sm"
                        : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                    }`}
                  >
                    <Icon
                      size={18}
                      strokeWidth={1.9}
                      className="shrink-0"
                    />

                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* BRANCH INFORMATION & LOGOUT */}
      <div className="shrink-0 border-t border-slate-100 p-4">
        <div className="rounded-xl bg-slate-50 p-3">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#14243A] text-xs font-bold text-white">
              AF
            </div>

            <div className="min-w-0">
              <p className="text-xs font-bold text-slate-800">
                Aspandana Finance
              </p>

              <p className="mt-0.5 text-[10px] text-slate-500">
                Bihar Sharif Branch
              </p>
            </div>
          </div>
        </div>

        <Link
          href="/api/auth/logout"
          className="mt-3 flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-semibold text-red-600 transition-colors hover:bg-red-50"
        >
          <LogOut size={18} />
          Logout
        </Link>
      </div>
    </aside>
  );
}
