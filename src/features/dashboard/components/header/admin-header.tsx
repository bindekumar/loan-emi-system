
"use client";

import { Bell, Menu, Search, ShieldCheck } from "lucide-react";

interface AdminHeaderProps {
  onMenuClick?: () => void;
  adminName?: string;
}

export default function AdminHeader({
  onMenuClick,
  adminName = "Administrator",
}: AdminHeaderProps) {
  const initials = adminName
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join("")
    .toUpperCase();

  return (
    <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-6 lg:px-8">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          className="rounded-xl border border-slate-200 p-2 text-slate-600 transition-colors hover:bg-slate-50 lg:hidden"
        >
          <Menu size={20} />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-bold text-slate-900 sm:text-lg">
            Admin Dashboard
          </h1>
          <p className="hidden text-xs text-slate-500 sm:block">
            Manage your finance operations
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2 sm:gap-4">
        <div className="hidden h-10 w-52 items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-3 md:flex">
          <Search size={17} className="text-slate-400" />
          <span className="text-xs text-slate-400">Search anything...</span>
        </div>

        <button
          type="button"
          aria-label="Notifications"
          className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 transition-colors hover:bg-slate-50"
        >
          <Bell size={19} />
          <span className="absolute right-2 top-2 h-2 w-2 rounded-full border-2 border-white bg-amber-500" />
        </button>

        <div className="hidden h-9 w-px bg-slate-200 sm:block" />

        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-[#14243A] text-xs font-bold text-white">
            {initials || "AD"}
          </div>

          <div className="hidden sm:block">
            <p className="max-w-36 truncate text-xs font-bold text-slate-800">
              {adminName}
            </p>
            <p className="mt-0.5 flex items-center gap-1 text-[10px] font-medium text-emerald-600">
              <ShieldCheck size={12} />
              Super Admin
            </p>
          </div>
        </div>
      </div>
    </header>
  );
}
