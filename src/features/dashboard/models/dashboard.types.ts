
export interface DashboardStats {
  totalCustomers: number;
  activeLoans: number;
  totalEMI: number;
  totalCollection: number;
}

export interface MonthlyCollection {
  month: string;
  collection: number;
}

export type DashboardActivityType =
  | "loan"
  | "payment"
  | "customer";

export interface DashboardActivity {
  id: string;
  type: DashboardActivityType;
  title: string;
  description: string;
  amount?: number;
  date: Date | string;
}

export interface DashboardData {
  stats: DashboardStats;
  monthlyCollections: MonthlyCollection[];
  recentActivities: DashboardActivity[];
}
