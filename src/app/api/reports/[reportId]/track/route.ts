import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import Report from "@/models/Report";

export const runtime = "nodejs";

export async function GET(
  _request: Request,
  context: { params: Promise<{ reportId: string }> },
) {
  await connectToDatabase();
  const { reportId } = await context.params;
  const report = await Report.findOne({ trackingCode: reportId.toUpperCase() }).select(
    "trackingCode stage updatedAt",
  );

  if (!report) {
    return NextResponse.json({ message: "Case not found." }, { status: 404 });
  }

  return NextResponse.json({
    case: {
      code: report.trackingCode,
      stage: report.stage,
      updatedAt: report.updatedAt.toISOString(),
    },
  });
}
