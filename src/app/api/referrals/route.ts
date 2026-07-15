import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import Referral from "@/models/Referral";
import Report from "@/models/Report";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();
  const referrals = await Referral.find().sort({ createdAt: -1 }).limit(200);
  return NextResponse.json({ referrals });
}

export async function POST(request: NextRequest) {
  const { user, response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();
  const body = (await request.json()) as {
    reportId?: string;
    serviceName?: string;
    category?: string;
    notes?: string;
  };

  const report = await Report.findOne({ trackingCode: body.reportId?.toUpperCase() });
  if (!report) {
    return NextResponse.json({ message: "Case not found." }, { status: 404 });
  }

  const referral = await Referral.create({
    report: report._id,
    serviceName: body.serviceName?.trim() ?? "",
    category: body.category?.trim() ?? "general",
    notes: body.notes?.trim() ?? "",
    createdBy: new mongoose.Types.ObjectId(user!.id),
  });

  return NextResponse.json({ referral }, { status: 201 });
}
