import { NextResponse, type NextRequest } from "next/server";
import {
  ageRangeOptions,
  genderOptions,
  relationshipOptions,
  timeframeOptions,
  type ReportFormData,
} from "@/components/forms/report/types";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { rateLimit } from "@/lib/rate-limit";
import { generateTrackingCode } from "@/lib/tracking-code";
import { readJsonBody } from "@/lib/request-json";
import { serializeReport } from "@/lib/serializers";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import { clearServerCache, getOrSetServerCache } from "@/lib/server-cache";
import { isCaseManager } from "@/lib/case-access";
import Notification from "@/models/Notification";
import Report from "@/models/Report";
import User from "@/models/User";

export const runtime = "nodejs";

type SubmittedUrgency = Exclude<ReportFormData["urgency"], "">;

const validUrgencies = new Set<SubmittedUrgency>(["immediate", "ongoing", "past"]);
const validTimeframes = new Set(timeframeOptions.map((option) => option.value));
const validAgeRanges = new Set(ageRangeOptions.map((option) => option.value));
const validGenders = new Set(genderOptions.map((option) => option.value));
const validRelationships = new Set(relationshipOptions.map((option) => option.value));
const validIncidentTypes = new Set([
  "physical",
  "sexual",
  "emotional",
  "economic",
  "child-protection",
  "other",
]);
const validSupportOptions = new Set(["medical", "legal", "psychosocial", "shelter", "none"]);
const LOCATION_MAX_LENGTH = 120;
const NARRATIVE_MAX_LENGTH = 2500;

function isValidOptionalOption(value: string, options: Set<string>) {
  return value === "" || options.has(value);
}

type ReportPayloadInput = {
  reportingFor?: unknown;
  incidentTypes?: unknown;
  timeframe?: unknown;
  location?: unknown;
  narrative?: unknown;
  ageRange?: unknown;
  genderOfSurvivor?: unknown;
  relationshipToConcern?: unknown;
  supportNeeded?: unknown;
  urgency?: unknown;
  consent?: unknown;
};

type ReportPostBody = ReportPayloadInput & {
  report?: ReportPayloadInput;
};

function readText(value: unknown) {
  return typeof value === "string" ? value.trim() : "";
}

function readReportingFor(value: unknown): ReportFormData["reportingFor"] {
  const text = readText(value);
  return text === "myself" || text === "someone-else" ? text : "";
}

function isSubmittedUrgency(value: string): value is SubmittedUrgency {
  return validUrgencies.has(value as SubmittedUrgency);
}

async function uniqueTrackingCode() {
  for (let attempt = 0; attempt < 12; attempt++) {
    const code = generateTrackingCode();
    const exists = await Report.exists({ trackingCode: code });
    if (!exists) return code;
  }

  throw new Error("Unable to generate a unique tracking code.");
}

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/reports", async () => {
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      const { searchParams } = new URL(request.url);
      const status = searchParams.get("status");
      const urgency = searchParams.get("urgency");
      const assigned = searchParams.get("assigned");

      const query: Record<string, any> = {};
      if (status && status !== "all") {
        query.stage = status === "open" ? { $ne: "resolved" } : status;
      }
      if (urgency) query["report.urgency"] = urgency;
      if (isCaseManager(user)) query.assignedOfficer = user!.id;
      else if (assigned === "unassigned") query.assignedOfficer = null;

      const cacheKey = `api:reports:${user!.role}:${user!.id}:${searchParams.toString()}`;
      const payload = await getOrSetServerCache(cacheKey, async () => {
        await connectToDatabase();
        const reports = await Report.find(query)
          .populate("assignedOfficer")
          .sort({ submittedAt: -1 })
          .limit(500)
          .lean();

        return { cases: reports.map(serializeReport) };
      });

      return NextResponse.json(payload, {
        headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
      });
    } catch (error) {
      console.error("GET /api/reports error:", error);
      return NextResponse.json(
        { message: "Unable to load cases." },
        { status: 500 },
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withApiTiming(request, "/api/reports", async () => {
    const limited = rateLimit(request, "reports:create", { limit: 20, windowMs: 60_000 });
    if (limited) return limited;

    try {
      await connectToDatabase();
      const settings = await getOrCreateSystemSettings();

      if (settings.maintenanceMode) {
        return NextResponse.json(
          { message: "Reporting is temporarily unavailable while the system is under maintenance." },
          { status: 503 },
        );
      }

      const parsed = await readJsonBody<ReportPostBody>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;
      const report = body.report ?? body;

      if (!Array.isArray(report.incidentTypes) || report.incidentTypes.length === 0) {
        return NextResponse.json({ message: "At least one incident type is required." }, { status: 400 });
      }

      const incidentTypes = report.incidentTypes.map(String);
      if (incidentTypes.some((type) => !validIncidentTypes.has(type))) {
        return NextResponse.json({ message: "Select a valid incident type." }, { status: 400 });
      }

      const reportingFor = readReportingFor(report.reportingFor);
      if (readText(report.reportingFor) && !reportingFor) {
        return NextResponse.json({ message: "Select who this report concerns." }, { status: 400 });
      }

      const timeframe = readText(report.timeframe);
      if (!isValidOptionalOption(timeframe, validTimeframes)) {
        return NextResponse.json({ message: "Select a valid timeframe." }, { status: 400 });
      }

      const location = readText(report.location);
      if (location.length > LOCATION_MAX_LENGTH) {
        return NextResponse.json({ message: "Location must be 120 characters or fewer." }, { status: 400 });
      }

      const narrative = readText(report.narrative);
      if (narrative.length > NARRATIVE_MAX_LENGTH) {
        return NextResponse.json({ message: "Narrative must be 2500 characters or fewer." }, { status: 400 });
      }

      const ageRange = readText(report.ageRange);
      if (!isValidOptionalOption(ageRange, validAgeRanges)) {
        return NextResponse.json({ message: "Select a valid survivor age range." }, { status: 400 });
      }

      const genderOfSurvivor = readText(report.genderOfSurvivor);
      if (!isValidOptionalOption(genderOfSurvivor, validGenders)) {
        return NextResponse.json({ message: "Select a valid survivor gender." }, { status: 400 });
      }

      const relationshipToConcern = readText(report.relationshipToConcern);
      if (!isValidOptionalOption(relationshipToConcern, validRelationships)) {
        return NextResponse.json({ message: "Select a valid relationship." }, { status: 400 });
      }

      if (!Array.isArray(report.supportNeeded) || report.supportNeeded.length === 0) {
        return NextResponse.json({ message: "At least one support option is required." }, { status: 400 });
      }

      let supportNeeded = report.supportNeeded.map(String);
      if (supportNeeded.some((support) => !validSupportOptions.has(support))) {
        return NextResponse.json({ message: "Select a valid support option." }, { status: 400 });
      }

      if (supportNeeded.includes("none") && supportNeeded.length > 1) {
        supportNeeded = ["none"];
      }

      const urgency = String(report.urgency);
      if (!isSubmittedUrgency(urgency)) {
        return NextResponse.json({ message: "Please select the case urgency." }, { status: 400 });
      }

      if (report.consent !== true) {
        return NextResponse.json({ message: "Consent is required before submitting." }, { status: 400 });
      }

      const trackingCode = await uniqueTrackingCode();
      const created = new Report({
        trackingCode,
        stage: "received",
        assignedOfficer: null,
        notes: [],
        report: {
          reportingFor,
          incidentTypes,
          timeframe,
          location,
          narrative,
          ageRange,
          genderOfSurvivor,
          relationshipToConcern,
          supportNeeded,
          urgency,
          consent: true,
        },
      });
      await created.save();
      clearServerCache("api:reports");
      clearServerCache("api:dashboard-stats");

      const saved = await Report.findById(created._id).populate("assignedOfficer");
      if (!saved) {
        return NextResponse.json({ message: "Report was saved but could not be loaded." }, { status: 500 });
      }

      if (settings.notifyAdminsOnUrgentCases && urgency === "immediate") {
        const admins = await User.find({
          role: { $in: ["superadmin", "admin"] },
          status: "active",
        });
        if (admins.length > 0) {
          await Notification.create(
            admins.map((admin) => ({
              user: admin._id,
              title: "Immediate danger report",
              body: `Case ${trackingCode} was submitted as immediate danger.`,
              href: `/dashboard/cases/${trackingCode}`,
            })),
          );
        }
      }

      return NextResponse.json({ case: serializeReport(saved), code: trackingCode }, { status: 201 });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to submit this report right now." }, { status: 500 });
    }
  });
}
