import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { getSessionUser, requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-json";
import { canAccessCase, caseAccessDeniedResponse } from "@/lib/case-access";
import { createNotification } from "@/lib/notify";
import {
  serializeCaseAppointment,
  serializeCaseMessage,
  serializeSurvivorAction,
} from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import CaseAppointment from "@/models/CaseAppointment";
import CaseMessage from "@/models/CaseMessage";
import Notification from "@/models/Notification";
import Report from "@/models/Report";
import SurvivorAction from "@/models/SurvivorAction";
import User from "@/models/User";
import type {
  CaseAppointmentStatus,
  SurvivorActionStatus,
  SurvivorActionType,
} from "@/types";

export const runtime = "nodejs";

const MESSAGE_MAX_LENGTH = 1000;
const APPOINTMENT_SERVICE_MAX_LENGTH = 120;
const APPOINTMENT_LOCATION_MAX_LENGTH = 160;
const APPOINTMENT_NOTES_MAX_LENGTH = 600;
const ACTION_BODY_MAX_LENGTH = 1000;
const actionTypes: SurvivorActionType[] = [
  "support-received",
  "support-not-received",
  "closure-approved",
  "reopen-request",
  "complaint",
];
const actionStatuses: SurvivorActionStatus[] = ["new", "reviewed", "resolved"];
const appointmentStatuses: CaseAppointmentStatus[] = ["scheduled", "completed", "cancelled"];

type SupportPostBody =
  | { kind?: "message"; body?: unknown }
  | {
      kind?: "appointment";
      serviceName?: unknown;
      scheduledFor?: unknown;
      location?: unknown;
      notes?: unknown;
    }
  | { kind?: "survivor-action"; type?: unknown; body?: unknown };

type SupportPatchBody =
  | { kind?: "appointment"; appointmentId?: unknown; status?: unknown }
  | { kind?: "survivor-action"; actionId?: unknown; status?: unknown };

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function isSurvivorActionType(value: string): value is SurvivorActionType {
  return actionTypes.includes(value as SurvivorActionType);
}

function isSurvivorActionStatus(value: string): value is SurvivorActionStatus {
  return actionStatuses.includes(value as SurvivorActionStatus);
}

function isAppointmentStatus(value: string): value is CaseAppointmentStatus {
  return appointmentStatuses.includes(value as CaseAppointmentStatus);
}

async function findReport(code: string) {
  await connectToDatabase();
  return Report.findOne({ trackingCode: code.toUpperCase() }).select(
    "trackingCode assignedOfficer stage",
  );
}

async function loadSupport(reportId: mongoose.Types.ObjectId) {
  const [messages, appointments, actions] = await Promise.all([
    CaseMessage.find({ report: reportId, visibleToSurvivor: true }).sort({ createdAt: 1 }).lean(),
    CaseAppointment.find({ report: reportId }).sort({ scheduledFor: 1 }).lean(),
    SurvivorAction.find({ report: reportId }).sort({ createdAt: -1 }).lean(),
  ]);

  return {
    messages: messages.map(serializeCaseMessage),
    appointments: appointments.map(serializeCaseAppointment),
    actions: actions.map(serializeSurvivorAction),
  };
}

async function createNotificationForUser(
  userId: string | mongoose.Types.ObjectId,
  title: string,
  body: string,
  href: string,
) {
  await createNotification({ userId, title, body, href });
}

async function notifyCaseStaff(
  report: { _id: mongoose.Types.ObjectId; trackingCode: string; assignedOfficer?: unknown },
  title: string,
  body: string,
) {
  const recipientIds = new Set<string>();
  const assignedOfficer =
    report.assignedOfficer instanceof mongoose.Types.ObjectId
      ? report.assignedOfficer
      : null;

  if (assignedOfficer) recipientIds.add(assignedOfficer.toString());

  const admins = await User.find({
    role: { $in: ["superadmin", "admin"] },
    status: "active",
  })
    .select("_id")
    .lean();

  for (const admin of admins) recipientIds.add(admin._id.toString());
  if (recipientIds.size === 0) return;

  await Notification.create(
    Array.from(recipientIds).map((userId) => ({
      user: new mongoose.Types.ObjectId(userId),
      title,
      body,
      href: `/dashboard/cases/${report.trackingCode}`,
    })),
  );
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/support", async () => {
    try {
      const limited = rateLimit(request, "reports:support:read", { limit: 80, windowMs: 60_000 });
      if (limited) return limited;

      const { reportId } = await context.params;
      const report = await findReport(reportId);

      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }

      return NextResponse.json({ support: await loadSupport(report._id) });
    } catch (error) {
      console.error("GET /api/reports/[reportId]/support error:", error);
      return NextResponse.json(
        { message: "Unable to load support data." },
        { status: 500 },
      );
    }
  });
}

export async function POST(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/support", async () => {
    try {
      const limited = rateLimit(request, "reports:support:write", { limit: 40, windowMs: 60_000 });
      if (limited) return limited;

      const { reportId } = await context.params;
      const parsed = await readJsonBody<SupportPostBody>(request);
      if (!parsed.ok) return parsed.response;

      const report = await findReport(reportId);
      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }

      const body = parsed.data;

      if (body.kind === "message") {
        const messageBody = readText(body.body);
        if (messageBody.length < 2) {
          return NextResponse.json({ message: "Message must be at least 2 characters." }, { status: 400 });
        }
        if (messageBody.length > MESSAGE_MAX_LENGTH) {
          return NextResponse.json({ message: "Message must be 1000 characters or fewer." }, { status: 400 });
        }

        const user = await getSessionUser(request);
        if (user && !canAccessCase(user, report)) return caseAccessDeniedResponse();

        const message = await CaseMessage.create({
          report: report._id,
          sender: user ? "officer" : "survivor",
          senderName: user?.name ?? "Survivor",
          body: messageBody,
          visibleToSurvivor: true,
          createdBy: user ? new mongoose.Types.ObjectId(user.id) : null,
        });

        if (!user) {
          await notifyCaseStaff(
            report,
            "Survivor message received",
            `Case ${report.trackingCode} has a new survivor message.`,
          );
        } else {
          // Notify the assigned officer when an officer sends a survivor-facing message
          if (report.assignedOfficer && String(report.assignedOfficer) !== user.id) {
            await createNotificationForUser(
              report.assignedOfficer,
              "New Officer Message",
              `${user.name} sent a message on case ${report.trackingCode} visible to the survivor.`,
              `/dashboard/cases/${encodeURIComponent(report.trackingCode)}`,
            );
          }
        }

        clearServerCache("api:dashboard-stats");
        return NextResponse.json({ message: serializeCaseMessage(message) }, { status: 201 });
      }

      if (body.kind === "appointment") {
        const { user, response } = await requireSession(request);
        if (response) return response;
        if (!canAccessCase(user!, report)) return caseAccessDeniedResponse();

        const serviceName = readText(body.serviceName);
        const location = readText(body.location);
        const notes = readText(body.notes);
        const scheduledFor = new Date(readText(body.scheduledFor));

        if (serviceName.length < 2) {
          return NextResponse.json({ message: "Service or follow-up name is required." }, { status: 400 });
        }
        if (serviceName.length > APPOINTMENT_SERVICE_MAX_LENGTH) {
          return NextResponse.json({ message: "Service name must be 120 characters or fewer." }, { status: 400 });
        }
        if (!Number.isFinite(scheduledFor.getTime())) {
          return NextResponse.json({ message: "Enter a valid appointment date and time." }, { status: 400 });
        }
        if (location.length < 2) {
          return NextResponse.json({ message: "Appointment location is required." }, { status: 400 });
        }
        if (location.length > APPOINTMENT_LOCATION_MAX_LENGTH) {
          return NextResponse.json({ message: "Appointment location must be 160 characters or fewer." }, { status: 400 });
        }
        if (notes.length > APPOINTMENT_NOTES_MAX_LENGTH) {
          return NextResponse.json({ message: "Appointment notes must be 600 characters or fewer." }, { status: 400 });
        }

        const appointment = await CaseAppointment.create({
          report: report._id,
          serviceName,
          scheduledFor,
          location,
          notes,
          status: "scheduled",
          createdBy: new mongoose.Types.ObjectId(user!.id),
          createdByName: user!.name,
        });

        // Notify the assigned officer about the new appointment
        if (report.assignedOfficer && String(report.assignedOfficer) !== user!.id) {
          await createNotificationForUser(
            report.assignedOfficer,
            "Appointment Scheduled",
            `${user!.name} scheduled "${serviceName}" follow-up on case ${report.trackingCode}.`,
            `/dashboard/cases/${encodeURIComponent(report.trackingCode)}`,
          );
        }

        return NextResponse.json(
          { appointment: serializeCaseAppointment(appointment) },
          { status: 201 },
        );
      }

      if (body.kind === "survivor-action") {
        const type = readText(body.type);
        const actionBody = readText(body.body);

        if (!isSurvivorActionType(type)) {
          return NextResponse.json({ message: "Select a valid support action." }, { status: 400 });
        }
        if (actionBody.length > ACTION_BODY_MAX_LENGTH) {
          return NextResponse.json({ message: "Support message must be 1000 characters or fewer." }, { status: 400 });
        }
        if (
          (type === "support-not-received" || type === "reopen-request" || type === "complaint") &&
          actionBody.length < 10
        ) {
          return NextResponse.json({ message: "Please share at least 10 characters of detail." }, { status: 400 });
        }

        const action = await SurvivorAction.create({
          report: report._id,
          type,
          status: "new",
          body: actionBody,
        });

        await notifyCaseStaff(
          report,
          "Survivor support action",
          `Case ${report.trackingCode} has a new survivor support update.`,
        );

        clearServerCache("api:dashboard-stats");
        return NextResponse.json({ action: serializeSurvivorAction(action) }, { status: 201 });
      }

      return NextResponse.json({ message: "Select a valid support request type." }, { status: 400 });
    } catch (error) {
      console.error("POST /api/reports/[reportId]/support error:", error);
      return NextResponse.json(
        { message: "Unable to process support request." },
        { status: 500 },
      );
    }
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/support", async () => {
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      const { reportId } = await context.params;
      const parsed = await readJsonBody<SupportPatchBody>(request);
      if (!parsed.ok) return parsed.response;

      const report = await findReport(reportId);
      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }
      if (!canAccessCase(user!, report)) return caseAccessDeniedResponse();

      const body = parsed.data;

      if (body.kind === "appointment") {
        const appointmentId = readText(body.appointmentId);
        const status = readText(body.status);
        if (!mongoose.Types.ObjectId.isValid(appointmentId)) {
          return NextResponse.json({ message: "Invalid appointment." }, { status: 400 });
        }
        if (!isAppointmentStatus(status)) {
          return NextResponse.json({ message: "Invalid appointment status." }, { status: 400 });
        }

        const appointment = await CaseAppointment.findOneAndUpdate(
          { _id: appointmentId, report: report._id },
          { status },
          { returnDocument: "after", runValidators: true },
        );

        if (!appointment) {
          return NextResponse.json({ message: "Appointment not found." }, { status: 404 });
        }

        return NextResponse.json({ appointment: serializeCaseAppointment(appointment) });
      }

      if (body.kind === "survivor-action") {
        const actionId = readText(body.actionId);
        const status = readText(body.status);
        if (!mongoose.Types.ObjectId.isValid(actionId)) {
          return NextResponse.json({ message: "Invalid survivor action." }, { status: 400 });
        }
        if (!isSurvivorActionStatus(status)) {
          return NextResponse.json({ message: "Invalid survivor action status." }, { status: 400 });
        }

        const action = await SurvivorAction.findOneAndUpdate(
          { _id: actionId, report: report._id },
          { status },
          { returnDocument: "after", runValidators: true },
        );

        if (!action) {
          return NextResponse.json({ message: "Survivor action not found." }, { status: 404 });
        }

        return NextResponse.json({ action: serializeSurvivorAction(action) });
      }

      return NextResponse.json({ message: "Select a valid support update type." }, { status: 400 });
    } catch (error) {
      console.error("PATCH /api/reports/[reportId]/support error:", error);
      return NextResponse.json(
        { message: "Unable to update support data." },
        { status: 500 },
      );
    }
  });
}