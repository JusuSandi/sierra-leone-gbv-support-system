import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeReferral } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import Referral from "@/models/Referral";
import type { ReferralStatus } from "@/types";

export const runtime = "nodejs";

const statuses: ReferralStatus[] = ["planned", "sent", "completed", "cancelled"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ referralId: string }> },
) {
  return withApiTiming(request, "/api/referrals/[referralId]", async () => {
    const { response } = await requireSession(request);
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
    const referral = await Referral.findByIdAndUpdate(
      referralId,
      { status: body.status },
      { returnDocument: "after", runValidators: true },
    )
      .populate("report", "trackingCode")
      .populate("createdBy", "name");

    if (!referral) {
      return NextResponse.json({ message: "Referral not found." }, { status: 404 });
    }

    clearServerCache("api:referrals");

    return NextResponse.json({ referral: serializeReferral(referral) });
  });
}
