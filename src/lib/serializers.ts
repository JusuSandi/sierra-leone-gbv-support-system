import type { HydratedDocument } from "mongoose";
import type { Officer, SessionUser, StoredCase, StoredQuery } from "@/types";
import type { IUser } from "@/models/User";

function iso(value: Date | string | undefined) {
  return value ? new Date(value).toISOString() : new Date().toISOString();
}

export function serializeUser(user: HydratedDocument<IUser> | IUser): Officer {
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

export function serializeSessionUser(user: HydratedDocument<IUser> | IUser): SessionUser {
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

export function serializeReport(report: any): StoredCase {
  const assignedOfficer = report.assignedOfficer ? serializeUser(report.assignedOfficer) : null;

  return {
    code: report.trackingCode,
    stage: report.stage,
    submittedAt: iso(report.submittedAt),
    updatedAt: iso(report.updatedAt),
    assignedOfficerId:
      report.assignedOfficer?._id?.toString?.() ??
      report.assignedOfficer?.toString?.() ??
      null,
    assignedOfficer,
    notes: (report.notes ?? []).map((note: any) => ({
      id: note._id?.toString?.() ?? `${note.createdAt}-${note.authorName}`,
      authorId: note.author?.toString?.() ?? null,
      authorName: note.authorName,
      body: note.body,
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

export function serializeQuery(query: any): StoredQuery {
  return {
    id: query._id?.toString?.() ?? "",
    name: query.name,
    email: query.email,
    organization: query.organization ?? "",
    category: query.category,
    message: query.message,
    status: query.status,
    submittedAt: iso(query.submittedAt),
    updatedAt: iso(query.updatedAt),
  };
}
