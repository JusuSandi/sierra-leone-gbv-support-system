import type { ReportFormData } from "@/components/forms/report/types";

export type UserRole = "superadmin" | "admin" | "case-manager";
export type UserStatus = "active" | "disabled";

export type CaseStage = "received" | "in-review" | "in-progress" | "resolved";

export type QueryStatus = "new" | "in-progress" | "resolved";

export type ReferralStatus = "planned" | "sent" | "completed" | "cancelled";

export type ServiceCategory = "medical" | "legal" | "psychosocial" | "shelter";

export type CaseMessageSender = "survivor" | "officer";

export type CaseAppointmentStatus = "scheduled" | "completed" | "cancelled";

export type SurvivorActionType =
  | "support-received"
  | "support-not-received"
  | "closure-approved"
  | "reopen-request"
  | "complaint";

export type SurvivorActionStatus = "new" | "reviewed" | "resolved";

export interface SupportService {
  id: string;
  name: string;
  category: ServiceCategory;
  region: string;
  latitude: number;
  longitude: number;
  description: string;
  hours: string;
  contact: string;
  walkInAllowed: boolean;
  createdAt?: string;
  updatedAt?: string;
}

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
  referrals: CaseReferral[];
  messages: CaseMessage[];
  appointments: CaseAppointment[];
  actions: SurvivorAction[];
}

export interface CaseReferral {
  id: string;
  reportId: string;
  serviceName: string;
  category: string;
  status: ReferralStatus;
  notes: string;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseMessage {
  id: string;
  reportId: string;
  sender: CaseMessageSender;
  senderName: string;
  body: string;
  createdAt: string;
}

export interface CaseAppointment {
  id: string;
  reportId: string;
  serviceName: string;
  scheduledFor: string;
  location: string;
  notes: string;
  status: CaseAppointmentStatus;
  createdByName: string;
  createdAt: string;
  updatedAt: string;
}

export interface SurvivorAction {
  id: string;
  reportId: string;
  type: SurvivorActionType;
  status: SurvivorActionStatus;
  body: string;
  createdAt: string;
  updatedAt: string;
}

export interface CaseSupport {
  messages: CaseMessage[];
  appointments: CaseAppointment[];
  actions: SurvivorAction[];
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
  recentQueries: StoredQuery[];
  unassignedCount: number;
}

export interface SystemSettings {
  id: string;
  organizationName: string;
  defaultRegion: string;
  emergencyContactEmail: string;
  emergencyHotline: string;
  caseSlaHours: number;
  retentionYears: number;
  allowCaseManagerAssignments: boolean;
  requireResolutionNotes: boolean;
  notifyAdminsOnUrgentCases: boolean;
  showServiceDirectory: boolean;
  maintenanceMode: boolean;
  updatedAt: string;
}
