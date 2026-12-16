
"use client";

import { useState, type ReactNode } from "react";
import { X } from "lucide-react";

import AdminSidebar from "./sidebar/admin-sidebar";
import AdminHeader from "./header/admin-header";

interface AdminShellProps {
  children: ReactNode;
  adminName: string;
}

export default function AdminShell({
  children,
  adminName,
}: AdminShellProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);

  return (
    <div className="min-h-screen bg-[#F5F7FA]">
      <div className="flex min-h-screen">
        {/* Desktop Sidebar */}
        <div className="hidden lg:block">
          <AdminSidebar />
        </div>

        {/* Mobile Sidebar */}
        {sidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <button
              type="button"
              aria-label="Close navigation"
              onClick={() => setSidebarOpen(false)}
              className="absolute inset-0 bg-slate-950/40"
            />

            <div className="relative z-10 h-full w-[280px] max-w-[85vw]">
              <AdminSidebar onClose={() => setSidebarOpen(false)} />

              <button
                type="button"
                aria-label="Close sidebar"
                onClick={() => setSidebarOpen(false)}
                className="absolute right-2 top-5 rounded-lg p-2 text-slate-500 hover:bg-slate-100"
              >
                <X size={18} />
              </button>
            </div>
          </div>
        )}

        {/* Main Content */}
        <div className="flex min-w-0 flex-1 flex-col">
          <AdminHeader
            adminName={adminName}
            onMenuClick={() => setSidebarOpen(true)}
          />

          <main className="flex-1 p-4 sm:p-6 lg:p-8">
            {children}
          </main>
        </div>
      </div>
    </div>
  );
}
