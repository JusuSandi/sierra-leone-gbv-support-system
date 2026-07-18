import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeReport } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import Report from "@/models/Report";
import User from "@/models/User";
import type { CaseStage } from "@/types";

export const runtime = "nodejs";

const stages: CaseStage[] = ["received", "in-review", "in-progress", "resolved"];
const CASE_NOTE_MAX_LENGTH = 1000;

async function findReport(code: string) {
  return Report.findOne({ trackingCode: code.toUpperCase() }).populate("assignedOfficer");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]", async () => {
    const { response } = await requireSession(request);
    if (response) return response;

    await connectToDatabase();
    const { reportId } = await context.params;
    const report = await findReport(reportId);

    if (!report) {
      return NextResponse.json({ message: "Case not found." }, { status: 404 });
    }

    return NextResponse.json({ case: serializeReport(report) });
  });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    try {
      await connectToDatabase();
      const settings = await getOrCreateSystemSettings();
      const { reportId } = await context.params;
      const parsed = await readJsonBody<{
        stage?: CaseStage;
        assignedOfficerId?: string | null;
        note?: string;
      }>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      const report = await Report.findOne({ trackingCode: reportId.toUpperCase() });
      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }

      if (body.stage !== undefined) {
        if (!stages.includes(body.stage)) {
          return NextResponse.json({ message: "Invalid case status." }, { status: 400 });
        }
        const note = body.note?.trim();
        if (note && note.length > CASE_NOTE_MAX_LENGTH) {
          return NextResponse.json({ message: "Case note must be 1000 characters or fewer." }, { status: 400 });
        }
        if (settings.requireResolutionNotes && body.stage === "resolved" && !note && report.notes.length === 0) {
          return NextResponse.json(
            { message: "Add a case note before marking this case resolved." },
            { status: 400 },
          );
        }
        report.stage = body.stage;
      }

      if (body.assignedOfficerId !== undefined) {
        if (!settings.allowCaseManagerAssignments) {
          return NextResponse.json(
            { message: "Case manager assignments are currently disabled by system settings." },
            { status: 403 },
          );
        }

        if (!body.assignedOfficerId) {
          report.assignedOfficer = null;
        } else {
          if (!mongoose.Types.ObjectId.isValid(body.assignedOfficerId)) {
            return NextResponse.json({ message: "Invalid officer." }, { status: 400 });
          }
          const officer = await User.findOne({
            _id: body.assignedOfficerId,
            status: "active",
          });
          if (!officer) {
            return NextResponse.json({ message: "Officer not found." }, { status: 404 });
          }
          report.assignedOfficer = officer._id;
        }
      }

      const note = body.note?.trim();
      if (note) {
        if (note.length > CASE_NOTE_MAX_LENGTH) {
          return NextResponse.json({ message: "Case note must be 1000 characters or fewer." }, { status: 400 });
        }
        report.notes.push({
          author: new mongoose.Types.ObjectId(user!.id),
          authorName: user!.name,
          body: note,
          createdAt: new Date(),
        });
      }

      await report.save();

      const updated = await findReport(reportId);
      if (!updated) {
        return NextResponse.json({ message: "Case was updated but could not be loaded." }, { status: 500 });
      }

      clearServerCache("api:reports");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ case: serializeReport(updated) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to update this case." }, { status: 500 });
    }
  });
}
