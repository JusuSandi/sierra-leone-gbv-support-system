import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeReport } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import { canAccessCase, caseAccessDeniedResponse, isAdminUser } from "@/lib/case-access";
import { createNotification } from "@/lib/notify";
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
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      await connectToDatabase();
      const { reportId } = await context.params;
      const report = await findReport(reportId);

      console.log("[GET /api/reports/[reportId]]", {
        reportId,
        user: { id: user!.id, role: user!.role, name: user!.name },
        found: !!report,
        assignedOfficer: report?.assignedOfficer
          ? typeof report.assignedOfficer === "object"
            ? JSON.stringify(report.assignedOfficer).slice(0, 200)
            : String(report.assignedOfficer)
          : null,
      });

      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }
      if (!canAccessCase(user!, report)) return caseAccessDeniedResponse();

      return NextResponse.json({ case: serializeReport(report) });
    } catch (error) {
      console.error("GET /api/reports/[reportId] error:", error);
      return NextResponse.json(
        { message: "Unable to load this case." },
        { status: 500 },
      );
    }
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
      if (!canAccessCase(user!, report)) return caseAccessDeniedResponse();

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
        if (!isAdminUser(user)) {
          return NextResponse.json(
            { message: "Only admins can assign or reassign cases." },
            { status: 403 },
          );
        }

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
      clearServerCache("api:referrals");
      clearServerCache("api:dashboard-stats");

      // --- Generate notifications ---
      const caseHref = `/dashboard/cases/${encodeURIComponent(reportId)}`;
      const stageLabels: Record<CaseStage, string> = {
        received: "Received",
        "in-review": "In Review",
        "in-progress": "In Progress",
        resolved: "Resolved",
      };

      // Notify when case is assigned to an officer
      if (body.assignedOfficerId !== undefined && report.assignedOfficer) {
        const assignedId = report.assignedOfficer.toString
          ? report.assignedOfficer.toString()
          : String(report.assignedOfficer);
        await createNotification({
          userId: assignedId,
          title: "Case Assigned to You",
          body: `Case ${reportId.toUpperCase()} has been assigned to you by ${user!.name}.`,
          href: caseHref,
        });
        // Also notify admins (excluding the actor)
        await createNotification({
          userId: user!.id,
          title: "Case Assignment Updated",
          body: `Case ${reportId.toUpperCase()} has been ${body.assignedOfficerId ? "assigned" : "unassigned"}.`,
          href: caseHref,
        });
      }

      // Notify when stage changes
      if (body.stage !== undefined) {
        await createNotification({
          userId: user!.id,
          title: "Case Status Updated",
          body: `Case ${reportId.toUpperCase()} status changed to "${stageLabels[body.stage]}".`,
          href: caseHref,
        });
      }

      // Notify when a note is added
      if (note && note.length > 0) {
        // Notify the assigned officer (if different from the author)
        if (report.assignedOfficer) {
          const assignedId = report.assignedOfficer.toString
            ? report.assignedOfficer.toString()
            : String(report.assignedOfficer);
          if (assignedId !== user!.id) {
            await createNotification({
              userId: assignedId,
              title: "New Case Note",
              body: `${user!.name} added a note to case ${reportId.toUpperCase()}.`,
              href: caseHref,
            });
          }
        }
      }

      return NextResponse.json({ case: serializeReport(updated) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to update this case." }, { status: 500 });
    }
  });
}
