import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeReport } from "@/lib/serializers";
import Report from "@/models/Report";
import User from "@/models/User";
import type { CaseStage } from "@/types";

export const runtime = "nodejs";

const stages: CaseStage[] = ["received", "in-review", "in-progress", "resolved"];

async function findReport(code: string) {
  return Report.findOne({ trackingCode: code.toUpperCase() }).populate("assignedOfficer");
}

export async function GET(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();
  const { reportId } = await context.params;
  const report = await findReport(reportId);

  if (!report) {
    return NextResponse.json({ message: "Case not found." }, { status: 404 });
  }

  return NextResponse.json({ case: serializeReport(report) });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ reportId: string }> },
) {
  const { user, response } = await requireSession(request);
  if (response) return response;

  try {
    await connectToDatabase();
    const { reportId } = await context.params;
    const body = (await request.json()) as {
      stage?: CaseStage;
      assignedOfficerId?: string | null;
      note?: string;
    };

    const report = await Report.findOne({ trackingCode: reportId.toUpperCase() });
    if (!report) {
      return NextResponse.json({ message: "Case not found." }, { status: 404 });
    }

    if (body.stage !== undefined) {
      if (!stages.includes(body.stage)) {
        return NextResponse.json({ message: "Invalid case status." }, { status: 400 });
      }
      report.stage = body.stage;
    }

    if (body.assignedOfficerId !== undefined) {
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
      report.notes.push({
        author: new mongoose.Types.ObjectId(user!.id),
        authorName: user!.name,
        body: note,
        createdAt: new Date(),
      });
    }

    await report.save();

    const updated = await findReport(reportId);
    return NextResponse.json({ case: serializeReport(updated) });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to update this case." }, { status: 500 });
  }
}
