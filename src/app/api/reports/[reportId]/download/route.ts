import { NextResponse, type NextRequest } from "next/server";
import { requireSuperAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import {
  ageRangeOptions,
  genderOptions,
  incidentTypeOptions,
  relationshipOptions,
  supportOptions,
  timeframeOptions,
} from "@/components/forms/report/types";
import CaseAppointment from "@/models/CaseAppointment";
import CaseMessage from "@/models/CaseMessage";
import Referral from "@/models/Referral";
import Report from "@/models/Report";
import SurvivorAction from "@/models/SurvivorAction";
import type {
  CaseAppointmentStatus,
  CaseStage,
  ReferralStatus,
  SurvivorActionStatus,
  SurvivorActionType,
} from "@/types";

export const runtime = "nodejs";

const urgencyLabels = {
  immediate: "Immediate danger",
  ongoing: "Ongoing concern",
  past: "Past incident",
  "": "Not specified",
};

const stageLabels: Record<CaseStage, string> = {
  received: "Received",
  "in-review": "Under review",
  "in-progress": "In progress",
  resolved: "Resolved",
};

const referralStatusLabels: Record<ReferralStatus, string> = {
  planned: "Planned",
  sent: "Sent",
  completed: "Completed",
  cancelled: "Cancelled",
};

const appointmentStatusLabels: Record<CaseAppointmentStatus, string> = {
  scheduled: "Scheduled",
  completed: "Completed",
  cancelled: "Cancelled",
};

const survivorActionLabels: Record<SurvivorActionType, string> = {
  "support-received": "Support received",
  "support-not-received": "Still needs support",
  "closure-approved": "Closure approved",
  "reopen-request": "Reopen requested",
  complaint: "Complaint raised",
};

const survivorActionStatusLabels: Record<SurvivorActionStatus, string> = {
  new: "New",
  reviewed: "Reviewed",
  resolved: "Resolved",
};

function labelFrom(options: { value: string; label: string }[], value?: string) {
  return options.find((option) => option.value === value)?.label ?? (value || "Not specified");
}

function labelsFrom(options: { value: string; label: string }[], values?: string[]) {
  if (!values?.length) return "Not specified";
  return values.map((value) => labelFrom(options, value)).join(", ");
}

function dateTime(value?: Date | string | null) {
  if (!value) return "Not specified";
  return new Date(value).toLocaleString("en-US", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function line(label: string, value: unknown) {
  return `${label}: ${String(value ?? "Not specified")}`;
}

function section(title: string, lines: string[]) {
  return [``, title, "-".repeat(title.length), ...lines].join("\n");
}

function filenameFor(code: string) {
  return `case-report-${code.replace(/[^A-Z0-9-]/gi, "_")}.txt`;
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/download", async () => {
    const { user, response } = await requireSuperAdmin(request);
    if (response) return response;

    await connectToDatabase();
    const { reportId } = await context.params;
    const report = await Report.findOne({ trackingCode: reportId.toUpperCase() })
      .populate("assignedOfficer", "name email region")
      .lean();

    if (!report) {
      return NextResponse.json({ message: "Case not found." }, { status: 404 });
    }

    const [referrals, messages, appointments, actions] = await Promise.all([
      Referral.find({ report: report._id }).populate("createdBy", "name").sort({ createdAt: -1 }).lean(),
      CaseMessage.find({ report: report._id }).sort({ createdAt: 1 }).lean(),
      CaseAppointment.find({ report: report._id }).sort({ scheduledFor: 1 }).lean(),
      SurvivorAction.find({ report: report._id }).sort({ createdAt: -1 }).lean(),
    ]);

    const assignedOfficerRecord =
      report.assignedOfficer && typeof report.assignedOfficer === "object"
        ? (report.assignedOfficer as unknown as Record<string, unknown>)
        : null;
    const assignedOfficer = assignedOfficerRecord
      ? `${String(assignedOfficerRecord.name ?? "Unknown")} (${String(assignedOfficerRecord.region ?? "No region")})`
      : "Unassigned";

    const content = [
      "Online GBV Support System - Case Report",
      `Downloaded by: ${user!.name} (${user!.email})`,
      `Downloaded at: ${dateTime(new Date())}`,
      section("Case Summary", [
        line("Tracking code", report.trackingCode),
        line("Current stage", stageLabels[report.stage as CaseStage] ?? report.stage),
        line("Submitted", dateTime(report.submittedAt)),
        line("Last updated", dateTime(report.updatedAt)),
        line("Assigned officer", assignedOfficer),
      ]),
      section("Anonymous Report Details", [
        line("Reporting for", report.report.reportingFor || "Not specified"),
        line("Incident type", labelsFrom(incidentTypeOptions, report.report.incidentTypes)),
        line("Timeframe", labelFrom(timeframeOptions, report.report.timeframe)),
        line("Location context", report.report.location || "Not specified"),
        line("Survivor age range", labelFrom(ageRangeOptions, report.report.ageRange)),
        line("Survivor gender", labelFrom(genderOptions, report.report.genderOfSurvivor)),
        line("Relationship to concern", labelFrom(relationshipOptions, report.report.relationshipToConcern)),
        line("Support requested", labelsFrom(supportOptions, report.report.supportNeeded)),
        line("Urgency", urgencyLabels[report.report.urgency as keyof typeof urgencyLabels] ?? report.report.urgency),
        "",
        "Narrative:",
        report.report.narrative || "No narrative provided.",
      ]),
      section(
        "Case Notes",
        report.notes.length
          ? report.notes.map((note) => `${dateTime(note.createdAt)} - ${note.authorName}: ${note.body}`)
          : ["No case notes recorded."],
      ),
      section(
        "Referrals",
        referrals.length
          ? referrals.map((referral) =>
              [
                line("Service", referral.serviceName),
                line("Category", referral.category),
                line("Status", referralStatusLabels[referral.status as ReferralStatus] ?? referral.status),
                line(
                  "Created by",
                  referral.createdBy && typeof referral.createdBy === "object" && "name" in referral.createdBy
                    ? referral.createdBy.name
                    : "Unknown",
                ),
                line("Created", dateTime(referral.createdAt)),
                line("Notes", referral.notes || "None"),
              ].join("\n"),
            )
          : ["No referrals linked."],
      ),
      section(
        "Survivor-Facing Messages",
        messages.length
          ? messages.map((message) =>
              `${dateTime(message.createdAt)} - ${message.senderName} (${message.sender}): ${message.body}`,
            )
          : ["No messages recorded."],
      ),
      section(
        "Appointments and Follow-Up",
        appointments.length
          ? appointments.map((appointment) =>
              [
                line("Service", appointment.serviceName),
                line("Scheduled for", dateTime(appointment.scheduledFor)),
                line("Location/contact method", appointment.location),
                line(
                  "Status",
                  appointmentStatusLabels[appointment.status as CaseAppointmentStatus] ?? appointment.status,
                ),
                line("Created by", appointment.createdByName),
                line("Notes", appointment.notes || "None"),
              ].join("\n"),
            )
          : ["No appointments scheduled."],
      ),
      section(
        "Survivor Confirmations and Requests",
        actions.length
          ? actions.map((action) =>
              [
                line("Action", survivorActionLabels[action.type as SurvivorActionType] ?? action.type),
                line("Status", survivorActionStatusLabels[action.status as SurvivorActionStatus] ?? action.status),
                line("Created", dateTime(action.createdAt)),
                line("Message", action.body || "None"),
              ].join("\n"),
            )
          : ["No survivor confirmations or requests recorded."],
      ),
    ].join("\n");

    return new NextResponse(content, {
      headers: {
        "Cache-Control": "no-store",
        "Content-Disposition": `attachment; filename="${filenameFor(report.trackingCode)}"`,
        "Content-Type": "text/plain; charset=utf-8",
      },
    });
  });
}
