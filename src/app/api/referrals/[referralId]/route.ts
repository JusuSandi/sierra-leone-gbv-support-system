import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeReferral } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import { canAccessCase, caseAccessDeniedResponse } from "@/lib/case-access";
import { createNotification } from "@/lib/notify";
import Referral from "@/models/Referral";
import Report from "@/models/Report";
import type { ReferralStatus } from "@/types";

export const runtime = "nodejs";

const statuses: ReferralStatus[] = ["planned", "sent", "completed", "cancelled"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ referralId: string }> },
) {
  return withApiTiming(request, "/api/referrals/[referralId]", async () => {
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      const { referralId } = await context.params;
      if (!mongoose.Types.ObjectId.isValid(referralId)) {
        return NextResponse.json({ message: "Invalid referral." }, { status: 400 });
      }

      const parsed = await readJsonBody<{ status?: ReferralStatus }>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      if (!body.status || !statuses.includes(body.status)) {
        return NextResponse.json({ message: "Invalid referral status." }, { status: 400 });
      }

      await connectToDatabase();
      const existing = await Referral.findById(referralId).populate("report", "trackingCode assignedOfficer");

      if (!existing) {
        return NextResponse.json({ message: "Referral not found." }, { status: 404 });
      }
      if (!canAccessCase(user!, existing.report as { assignedOfficer?: unknown })) {
        return caseAccessDeniedResponse();
      }

      existing.status = body.status;
      await existing.save();

      await existing.populate("report", "trackingCode");
      await existing.populate("createdBy", "name");

      clearServerCache("api:referrals");

      // Notify the assigned officer about the referral status update
      const reportDoc = await Report.findOne({ trackingCode: (existing.report as { trackingCode?: string })?.trackingCode?.toUpperCase() });
      if (reportDoc?.assignedOfficer && String(reportDoc.assignedOfficer) !== user!.id) {
        const statusLabels: Record<ReferralStatus, string> = {
          planned: "Planned",
          sent: "Sent",
          completed: "Completed",
          cancelled: "Cancelled",
        };
        await createNotification({
          userId: reportDoc.assignedOfficer,
          title: "Referral Status Updated",
          body: `${user!.name} changed referral "${existing.serviceName}" to "${statusLabels[body.status]}" for case ${(existing.report as { trackingCode?: string })?.trackingCode}.`,
          href: `/dashboard/cases/${encodeURIComponent((existing.report as { trackingCode?: string })?.trackingCode ?? "")}`,
        });
      }

      return NextResponse.json({ referral: serializeReferral(existing) });
    } catch (error) {
      console.error("PATCH /api/referrals/[referralId] error:", error);
      return NextResponse.json(
        { message: "Unable to update referral." },
        { status: 500 },
      );
    }
  });
}
