import type { HydratedDocument } from "mongoose";
import type {
  CaseAppointment,
  CaseMessage,
  CaseReferral,
  Officer,
  SessionUser,
  StoredCase,
  StoredQuery,
  SupportService,
  SurvivorAction,
  SystemSettings,
} from "@/types";
import type { ReportFormData } from "@/components/forms/report/types";
import type { IUser } from "@/models/User";
import type { ISystemSettings } from "@/models/SystemSettings";
import type { IService } from "@/models/Service";
import type { ICaseMessage } from "@/models/CaseMessage";
import type { ICaseAppointment } from "@/models/CaseAppointment";
import type { ISurvivorAction } from "@/models/SurvivorAction";

type IdLike = { toString(): string };
type UserLike = HydratedDocument<IUser> | IUser;
type NoteLike = {
  _id?: IdLike;
  author?: IdLike | null;
  authorName?: string;
  body?: string;
  createdAt?: Date | string;
};
type ReportLike = {
  trackingCode?: string;
  stage?: StoredCase["stage"];
  submittedAt?: Date | string;
  updatedAt?: Date | string;
  assignedOfficer?: UserLike | IdLike | null;
  notes?: NoteLike[];
  report?: Partial<ReportFormData>;
};
type QueryLike = {
  _id?: IdLike;
  name?: string;
  email?: string;
  organization?: string;
  category?: string;
  message?: string;
  status?: StoredQuery["status"];
  submittedAt?: Date | string;
  updatedAt?: Date | string;
};
type ReferralLike = {
  _id?: IdLike;
  report?: { trackingCode?: string } | IdLike | null;
  serviceName?: string;
  category?: string;
  status?: CaseReferral["status"];
  notes?: string;
  createdBy?: { name?: string } | IdLike | null;
  createdAt?: Date | string;
  updatedAt?: Date | string;
};
type ServiceLike = Partial<IService> & {
  _id?: IdLike | null;
  seedId?: string | null;
};
type MessageLike = Partial<ICaseMessage> & {
  _id?: IdLike | null;
  report?: { trackingCode?: string } | IdLike | null;
};
type AppointmentLike = Partial<ICaseAppointment> & {
  _id?: IdLike | null;
  report?: { trackingCode?: string } | IdLike | null;
};
type SurvivorActionLike = Partial<ISurvivorAction> & {
  _id?: IdLike | null;
  report?: { trackingCode?: string } | IdLike | null;
};

function iso(value: Date | string | undefined) {
  return value ? new Date(value).toISOString() : new Date().toISOString();
}

function toId(value: unknown): string | null {
  if (!value) return null;
  if (typeof value !== "object") return null;

  const record = value as {
    _id?: IdLike | null;
    toHexString?: () => string;
    constructor?: { name?: string };
    toString?: () => string;
  };

  if ("_id" in record) return record._id ? record._id.toString() : null;
  if (typeof record.toHexString === "function") return record.toHexString();
  if (record.constructor?.name === "ObjectId" && typeof record.toString === "function") {
    return record.toString();
  }
  return null;
}

function isUserLike(value: unknown): value is UserLike {
  return Boolean(
    value &&
      typeof value === "object" &&
      "name" in value &&
      "email" in value &&
      "role" in value,
  );
}

export function serializeUser(user: UserLike): Officer {
  const raw = user as IUser & { _id?: { toString(): string } };
  return {
    id: raw._id?.toString() ?? "",
    name: raw.name,
    email: raw.email,
    role: raw.role,
    status: raw.status,
    region: raw.region,
    initials: raw.initials,
    color: raw.color,
    createdAt: iso(raw.createdAt),
    updatedAt: iso(raw.updatedAt),
  };
}

export function serializeSessionUser(user: UserLike): SessionUser {
  const officer = serializeUser(user);
  return {
    id: officer.id,
    name: officer.name,
    email: officer.email,
    role: officer.role,
    initials: officer.initials,
    color: officer.color,
  };
}

export function serializeReport(report: ReportLike): StoredCase {
  const assignedOfficer = isUserLike(report.assignedOfficer)
    ? serializeUser(report.assignedOfficer)
    : null;

  return {
    code: report.trackingCode ?? "",
    stage: report.stage ?? "received",
    submittedAt: iso(report.submittedAt),
    updatedAt: iso(report.updatedAt),
    assignedOfficerId: toId(report.assignedOfficer),
    assignedOfficer,
    notes: (report.notes ?? []).map((note) => ({
      id: toId(note._id) ?? `${note.createdAt}-${note.authorName}`,
      authorId: toId(note.author),
      authorName: note.authorName ?? "",
      body: note.body ?? "",
      createdAt: iso(note.createdAt),
    })),
    report: {
      reportingFor: report.report?.reportingFor ?? "",
      incidentTypes: report.report?.incidentTypes ?? [],
      timeframe: report.report?.timeframe ?? "",
      location: report.report?.location ?? "",
      narrative: report.report?.narrative ?? "",
      ageRange: report.report?.ageRange ?? "",
      genderOfSurvivor: report.report?.genderOfSurvivor ?? "",
      relationshipToConcern: report.report?.relationshipToConcern ?? "",
      supportNeeded: report.report?.supportNeeded ?? [],
      urgency: report.report?.urgency ?? "",
      consent: Boolean(report.report?.consent),
    },
  };
}

export function serializeQuery(query: QueryLike): StoredQuery {
  return {
    id: toId(query._id) ?? "",
    name: query.name ?? "",
    email: query.email ?? "",
    organization: query.organization ?? "",
    category: query.category ?? "general",
    message: query.message ?? "",
    status: query.status ?? "new",
    submittedAt: iso(query.submittedAt),
    updatedAt: iso(query.updatedAt),
  };
}

export function serializeReferral(referral: ReferralLike): CaseReferral {
  const reportId =
    referral.report && typeof referral.report === "object" && "trackingCode" in referral.report
      ? referral.report.trackingCode
      : toId(referral.report);
  const createdByName =
    referral.createdBy && typeof referral.createdBy === "object" && "name" in referral.createdBy
      ? referral.createdBy.name
      : "";

  return {
    id: toId(referral._id) ?? "",
    reportId: reportId ?? "",
    serviceName: referral.serviceName ?? "",
    category: referral.category ?? "",
    status: referral.status ?? "planned",
    notes: referral.notes ?? "",
    createdByName: createdByName ?? "",
    createdAt: iso(referral.createdAt),
    updatedAt: iso(referral.updatedAt),
  };
}

export function serializeService(service: ServiceLike): SupportService {
  return {
    id: service._id?.toString() ?? service.seedId ?? "",
    name: service.name ?? "",
    category: service.category ?? "medical",
    region: service.region ?? "",
    latitude: Number(service.latitude ?? 0),
    longitude: Number(service.longitude ?? 0),
    description: service.description ?? "",
    hours: service.hours ?? "",
    contact: service.contact ?? "",
    walkInAllowed: Boolean(service.walkInAllowed),
    createdAt: service.createdAt ? iso(service.createdAt) : undefined,
    updatedAt: service.updatedAt ? iso(service.updatedAt) : undefined,
  };
}

export function serializeCaseMessage(message: MessageLike): CaseMessage {
  const reportId =
    message.report && typeof message.report === "object" && "trackingCode" in message.report
      ? message.report.trackingCode
      : toId(message.report);

  return {
    id: toId(message._id) ?? "",
    reportId: reportId ?? "",
    sender: message.sender ?? "survivor",
    senderName: message.senderName ?? "",
    body: message.body ?? "",
    createdAt: iso(message.createdAt),
  };
}

export function serializeCaseAppointment(appointment: AppointmentLike): CaseAppointment {
  const reportId =
    appointment.report && typeof appointment.report === "object" && "trackingCode" in appointment.report
      ? appointment.report.trackingCode
      : toId(appointment.report);

  return {
    id: toId(appointment._id) ?? "",
    reportId: reportId ?? "",
    serviceName: appointment.serviceName ?? "",
    scheduledFor: iso(appointment.scheduledFor),
    location: appointment.location ?? "",
    notes: appointment.notes ?? "",
    status: appointment.status ?? "scheduled",
    createdByName: appointment.createdByName ?? "",
    createdAt: iso(appointment.createdAt),
    updatedAt: iso(appointment.updatedAt),
  };
}

export function serializeSurvivorAction(action: SurvivorActionLike): SurvivorAction {
  const reportId =
    action.report && typeof action.report === "object" && "trackingCode" in action.report
      ? action.report.trackingCode
      : toId(action.report);

  return {
    id: toId(action._id) ?? "",
    reportId: reportId ?? "",
    type: action.type ?? "support-received",
    status: action.status ?? "new",
    body: action.body ?? "",
    createdAt: iso(action.createdAt),
    updatedAt: iso(action.updatedAt),
  };
}

export function serializeSystemSettings(settings: HydratedDocument<ISystemSettings> | ISystemSettings): SystemSettings {
  const raw = settings as ISystemSettings & { _id?: { toString(): string } };
  return {
    id: raw._id?.toString() ?? "",
    organizationName: raw.organizationName,
    defaultRegion: raw.defaultRegion,
    emergencyContactEmail: raw.emergencyContactEmail,
    emergencyHotline: raw.emergencyHotline,
    caseSlaHours: raw.caseSlaHours,
    retentionYears: raw.retentionYears,
    allowCaseManagerAssignments: raw.allowCaseManagerAssignments,
    requireResolutionNotes: raw.requireResolutionNotes,
    notifyAdminsOnUrgentCases: raw.notifyAdminsOnUrgentCases,
    showServiceDirectory: raw.showServiceDirectory,
    maintenanceMode: raw.maintenanceMode,
    updatedAt: iso(raw.updatedAt),
  };
}
