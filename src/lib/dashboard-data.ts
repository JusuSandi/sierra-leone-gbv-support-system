import { apiRequest } from "@/lib/api-client";
import type { CaseStage, DashboardStats } from "@/types";

export type { DashboardStats };

export const stageLabels: Record<CaseStage, string> = {
  received: "Received",
  "in-review": "Under review",
  "in-progress": "In progress",
  resolved: "Resolved",
};

export const stageOrder: CaseStage[] = ["received", "in-review", "in-progress", "resolved"];

export async function getDashboardStats(): Promise<DashboardStats> {
  const data = await apiRequest<{ stats: DashboardStats }>("/api/dashboard/stats");
  return data.stats;
}
