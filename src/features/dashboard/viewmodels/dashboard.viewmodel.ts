
import { getDashboardData } from "../services/dashboard.service";
import type { DashboardData } from "../models/dashboard.types";

export async function getDashboardViewModel(): Promise<DashboardData> {
  return await getDashboardData();
}
