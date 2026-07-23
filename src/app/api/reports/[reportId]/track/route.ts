import { NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { rateLimit } from "@/lib/rate-limit";
import {
  serializeCaseAppointment,
  serializeCaseMessage,
  serializeReferral,
  serializeSurvivorAction,
} from "@/lib/serializers";
import CaseAppointment from "@/models/CaseAppointment";
import CaseMessage from "@/models/CaseMessage";
import Referral from "@/models/Referral";
import Report from "@/models/Report";
import SurvivorAction from "@/models/SurvivorAction";

export const runtime = "nodejs";

export async function GET(
  request: Request,
  context: { params: Promise<{ reportId: string }> },
) {
  return withApiTiming(request, "/api/reports/[reportId]/track", async () => {
    const limited = rateLimit(request, "reports:track", { limit: 80, windowMs: 60_000 });
    if (limited) return limited;

    await connectToDatabase();
    const { reportId } = await context.params;
    const report = await Report.findOne({ trackingCode: reportId.toUpperCase() }).select(
      "trackingCode stage updatedAt",
    ).lean();

    if (!report) {
      return NextResponse.json({ message: "Case not found." }, { status: 404 });
    }

    const [referrals, messages, appointments, actions] = await Promise.all([
      Referral.find({ report: report._id })
        .populate("report", "trackingCode")
        .sort({ createdAt: -1 })
        .lean(),
      CaseMessage.find({ report: report._id, visibleToSurvivor: true }).sort({ createdAt: 1 }).lean(),
      CaseAppointment.find({ report: report._id }).sort({ scheduledFor: 1 }).lean(),
      SurvivorAction.find({ report: report._id }).sort({ createdAt: -1 }).lean(),
    ]);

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
        messages: messages.map(serializeCaseMessage),
        appointments: appointments.map(serializeCaseAppointment),
        actions: actions.map(serializeSurvivorAction),
      },
    });
  });
}
