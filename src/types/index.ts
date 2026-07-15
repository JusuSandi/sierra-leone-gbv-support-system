import type { ReportFormData } from "@/components/forms/report/types";

export type UserRole = "superadmin" | "admin" | "case-manager";
export type UserStatus = "active" | "disabled";

export type CaseStage = "received" | "in-review" | "in-progress" | "resolved";

export type QueryStatus = "new" | "in-progress" | "resolved";

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  initials: string;
  color: string;
}

export interface Officer {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  status: UserStatus;
  region: string;
  initials: string;
  color: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseNote {
  id: string;
  authorId: string | null;
  authorName: string;
  body: string;
  createdAt: string;
}

export interface StoredCase {
  code: string;
  stage: CaseStage;
  submittedAt: string;
  updatedAt: string;
  assignedOfficerId: string | null;
  assignedOfficer: Officer | null;
  notes: CaseNote[];
  report: ReportFormData;
}

export interface CaseTrackingResult {
  code: string;
  stage: CaseStage;
  updatedAt: string;
}

export interface StoredQuery {
  id: string;
  name: string;
  email: string;
  organization: string;
  category: string;
  message: string;
  status: QueryStatus;
  submittedAt: string;
  updatedAt: string;
}

export interface DashboardStats {
  totalCases: number;
  openCases: number;
  urgentCases: number;
  resolvedCases: number;
  resolvedThisWeek: number;
  totalQueries: number;
  openQueries: number;
  stageBreakdown: { stage: CaseStage; count: number; pct: number }[];
  incidentTypeBreakdown: { type: string; count: number }[];
  trend: { label: string; count: number }[];
  recentCases: StoredCase[];
  unassignedCount: number;
}
