import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { serializeReferral } from "@/lib/serializers";
import Referral from "@/models/Referral";
import Report from "@/models/Report";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/track", async () => {
    await connectToDatabase();
    const { reportId } = await context.params;
    const report = await Report.findOne({ trackingCode: reportId.toUpperCase() }).select(
      "trackingCode stage updatedAt",
    ).lean();

    if (!report) {
      return NextResponse.json({ message: "Case not found." }, { status: 404 });
    }

    const referrals = await Referral.find({ report: report._id })
      .populate("report", "trackingCode")
      .sort({ createdAt: -1 })
      .lean();

    return NextResponse.json({
      case: {
        code: report.trackingCode,
        stage: report.stage,
        updatedAt: report.updatedAt.toISOString(),
        referrals: referrals.map((referral) => {
          const item = serializeReferral(referral);
          return {
            id: item.id,
            reportId: item.reportId,
            serviceName: item.serviceName,
            category: item.category,
            status: item.status,
            notes: "",
            createdByName: "",
            createdAt: item.createdAt,
            updatedAt: item.updatedAt,
          };
        }),
      },
    });
  });
}
