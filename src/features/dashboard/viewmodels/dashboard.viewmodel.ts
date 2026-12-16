
import { getDashboardData } from "../services/dashboard.service";

import type { DashboardData } from "../models/dashboard.types";

export async function getDashboardViewModel(): Promise<DashboardData> {
  try {
    return await getDashboardData();
  } catch (error) {
    console.error("Dashboard ViewModel Error:", error);

    throw new Error("Unable to load dashboard data.");
  }
}
