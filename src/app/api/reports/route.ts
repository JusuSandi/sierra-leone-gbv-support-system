import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { generateTrackingCode } from "@/lib/tracking-code";
import { serializeReport } from "@/lib/serializers";
import Report from "@/models/Report";

export const runtime = "nodejs";

const validUrgencies = new Set(["immediate", "ongoing", "past"]);

async function uniqueTrackingCode() {
  for (let attempt = 0; attempt < 12; attempt++) {
    const code = generateTrackingCode();
    const exists = await Report.exists({ trackingCode: code });
    if (!exists) return code;
  }

  throw new Error("Unable to generate a unique tracking code.");
}

export async function GET(request: NextRequest) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();

  const { searchParams } = new URL(request.url);
  const status = searchParams.get("status");
  const urgency = searchParams.get("urgency");
  const assigned = searchParams.get("assigned");

  const query: Record<string, any> = {};
  if (status && status !== "all") {
    if (status === "open") query.stage = { $ne: "resolved" };
    else query.stage = status;
  }
  if (urgency) query["report.urgency"] = urgency;
  if (assigned === "unassigned") query.assignedOfficer = null;

  const reports = await Report.find(query)
    .populate("assignedOfficer")
    .sort({ submittedAt: -1 })
    .limit(500);

  return NextResponse.json({ cases: reports.map(serializeReport) });
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();

    const body = (await request.json()) as any;
    const report = (body.report ?? body) as Record<string, any>;

    if (!Array.isArray(report.incidentTypes) || report.incidentTypes.length === 0) {
      return NextResponse.json({ message: "At least one incident type is required." }, { status: 400 });
    }

    if (!Array.isArray(report.supportNeeded) || report.supportNeeded.length === 0) {
      return NextResponse.json({ message: "At least one support option is required." }, { status: 400 });
    }

    if (!validUrgencies.has(String(report.urgency))) {
      return NextResponse.json({ message: "Please select the case urgency." }, { status: 400 });
    }

    if (report.consent !== true) {
      return NextResponse.json({ message: "Consent is required before submitting." }, { status: 400 });
    }

    const trackingCode = await uniqueTrackingCode();
    const created = await Report.create({
      trackingCode,
      stage: "received",
      assignedOfficer: null,
      notes: [],
      report,
    } as any);

    const saved = await Report.findById(created._id).populate("assignedOfficer");
    return NextResponse.json({ case: serializeReport(saved), code: trackingCode }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to submit this report right now." }, { status: 500 });
  }
}
