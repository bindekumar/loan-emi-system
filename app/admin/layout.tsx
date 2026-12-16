
import type { ReactNode } from "react";
import { Suspense } from "react";

import { requireAdmin } from "@/src/features/auth/services/admin-session.service";
import AdminShell from "@/src/features/dashboard/components/admin-shell";

interface AdminLayoutProps {
  children: ReactNode;
}

async function AdminContent({
  children,
}: AdminLayoutProps) {
  const admin = await requireAdmin();

  return (
    <AdminShell adminName={admin.name}>
      {children}
    </AdminShell>
  );
}

function AdminLoading() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-gray-50">
      <div className="text-center">
        <div className="mx-auto h-10 w-10 animate-spin rounded-full border-4 border-blue-600 border-t-transparent" />
        <p className="mt-3 text-sm font-medium text-gray-600">
          Loading admin dashboard...
        </p>
      </div>
    </div>
  );
}

export default function AdminLayout({
  children,
}: AdminLayoutProps) {
  return (
    <Suspense fallback={<AdminLoading />}>
      <AdminContent>{children}</AdminContent>
    </Suspense>
  );
}
