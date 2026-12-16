
import { Suspense } from "react";

import {
  LayoutDashboard,
  Users,
  HandCoins,
  CreditCard,
  Receipt,
  TrendingUp,
  Activity,
  CalendarDays,
} from "lucide-react";

import { getDashboardViewModel } from "@/src/features/dashboard/viewmodels/dashboard.viewmodel";

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatDate(value: Date | string) {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(value));
}

async function DashboardContent() {
  const dashboard = await getDashboardViewModel();

  const stats = [
    {
      title: "Total Customers",
      value: dashboard.stats.totalCustomers.toLocaleString("en-IN"),
      description: "Registered customers",
      icon: Users,
    },
    {
      title: "Active Loans",
      value: dashboard.stats.activeLoans.toLocaleString("en-IN"),
      description: "Currently running loans",
      icon: HandCoins,
    },
    {
      title: "Total EMI",
      value: formatCurrency(dashboard.stats.totalEMI),
      description: "Total scheduled EMI amount",
      icon: CreditCard,
    },
    {
      title: "Total Collection",
      value: formatCurrency(dashboard.stats.totalCollection),
      description: "Completed payment collection",
      icon: Receipt,
    },
  ];

  const maxCollection = Math.max(
    ...dashboard.monthlyCollections.map(
      (item) => item.collection
    ),
    1
  );

  return (
    <div className="mx-auto w-full max-w-[1600px] space-y-7">
      {/* Dashboard Header */}
      <div>
        <div className="mb-2 flex items-center gap-2 text-xs font-semibold text-slate-400">
          <LayoutDashboard size={15} />
          <span>OVERVIEW</span>
        </div>

        <h2 className="text-2xl font-bold tracking-tight text-slate-900">
          Dashboard Overview
        </h2>

        <p className="mt-2 text-sm text-slate-500">
          Welcome to Aspandana Finance administration panel.
        </p>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {stats.map((stat) => {
          const Icon = stat.icon;

          return (
            <div
              key={stat.title}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-sm font-medium text-slate-500">
                    {stat.title}
                  </p>

                  <h3 className="mt-4 break-words text-2xl font-bold text-slate-900">
                    {stat.value}
                  </h3>
                </div>

                <div className="shrink-0 rounded-xl bg-slate-100 p-3 text-[#14243A]">
                  <Icon size={21} />
                </div>
              </div>

              <p className="mt-4 text-xs text-slate-400">
                {stat.description}
              </p>
            </div>
          );
        })}
      </div>

      {/* Analytics and Activities */}
      <div className="grid grid-cols-1 gap-5 xl:grid-cols-3">
        {/* Monthly Collection Chart */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6 xl:col-span-2">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-emerald-50 p-3 text-emerald-600">
              <TrendingUp size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Business Overview
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Monthly payment collection - Last 6 months
              </p>
            </div>
          </div>

          <div className="mt-8">
            <div className="flex h-[230px] items-end justify-between gap-3 border-b border-slate-100 pb-2">
              {dashboard.monthlyCollections.map((item) => {
                const height =
                  item.collection > 0
                    ? Math.max(
                        (item.collection / maxCollection) * 100,
                        4
                      )
                    : 0;

                return (
                  <div
                    key={item.month}
                    className="flex h-full flex-1 flex-col items-center justify-end gap-3"
                  >
                    <div className="flex h-full w-full items-end justify-center">
                      <div
                        title={formatCurrency(item.collection)}
                        className="w-full max-w-14 rounded-t-lg bg-emerald-500 transition-all hover:bg-emerald-600"
                        style={{ height: `${height}%` }}
                      />
                    </div>

                    <span className="text-xs font-medium text-slate-500">
                      {item.month}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="mt-5 flex items-center justify-between text-xs text-slate-400">
              <span>Monthly collection</span>
              <span>Amount in INR</span>
            </div>
          </div>
        </div>

        {/* Recent Activities */}
        <div className="rounded-2xl border border-slate-200 bg-white p-6">
          <div className="flex items-center gap-3">
            <div className="rounded-xl bg-blue-50 p-3 text-blue-600">
              <Activity size={21} />
            </div>

            <div>
              <h3 className="font-bold text-slate-900">
                Recent Activities
              </h3>

              <p className="mt-1 text-xs text-slate-500">
                Latest payment activities
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-5">
            {dashboard.recentActivities.length > 0 ? (
              dashboard.recentActivities.map((activity) => (
                <div
                  key={activity.id}
                  className="flex items-start gap-3"
                >
                  <div className="mt-1 rounded-lg bg-slate-100 p-2 text-slate-600">
                    <Receipt size={16} />
                  </div>

                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-semibold text-slate-800">
                      {activity.title}
                    </p>

                    <p className="mt-1 truncate text-xs text-slate-500">
                      {activity.description}
                    </p>

                    <div className="mt-2 flex flex-wrap items-center justify-between gap-2">
                      <span className="flex items-center gap-1 text-xs text-slate-400">
                        <CalendarDays size={12} />
                        {formatDate(activity.date)}
                      </span>

                      {activity.amount !== undefined && (
                        <span className="text-xs font-bold text-emerald-600">
                          {formatCurrency(activity.amount)}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="flex min-h-[180px] items-center justify-center text-center">
                <p className="text-sm text-slate-400">
                  No recent activities available.
                </p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export default function AdminDashboardPage() {
  return (
    <Suspense
      fallback={
        <div className="flex min-h-[300px] items-center justify-center">
          <p className="text-sm text-slate-500">
            Loading dashboard...
          </p>
        </div>
      }
    >
      <DashboardContent />
    </Suspense>
  );
}
