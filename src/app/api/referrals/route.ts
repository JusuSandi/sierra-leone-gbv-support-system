import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeReferral } from "@/lib/serializers";
import { clearServerCache, getOrSetServerCache } from "@/lib/server-cache";
import { canAccessCase, caseAccessDeniedResponse, isCaseManager } from "@/lib/case-access";
import { createNotification } from "@/lib/notify";
import Referral from "@/models/Referral";
import Report from "@/models/Report";

export const runtime = "nodejs";

const referralCategories = ["medical", "legal", "psychosocial", "shelter"] as const;
type ReferralCategory = (typeof referralCategories)[number];

const categories = new Set<string>(referralCategories);
const SERVICE_NAME_MAX_LENGTH = 120;
const REFERRAL_NOTES_MAX_LENGTH = 1000;

type ReferralCreateBody = {
  reportId?: string;
  serviceName?: string;
  category?: string;
  notes?: string;
};

function isReferralCategory(category: string): category is ReferralCategory {
  return categories.has(category);
}

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/referrals", async () => {
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      const { searchParams } = new URL(request.url);
      const reportId = searchParams.get("reportId")?.trim();

      const payload = await getOrSetServerCache(`api:referrals:${user!.role}:${user!.id}:${searchParams.toString()}`, async () => {
        await connectToDatabase();
        const query: Record<string, unknown> = {};

        if (reportId) {
          const report = await Report.findOne({ trackingCode: reportId.toUpperCase() });
          if (!report) return { referrals: [] };
          if (!canAccessCase(user!, report)) return { referrals: [] };
          query.report = report._id;
        } else if (isCaseManager(user)) {
          const assignedReports = await Report.find({ assignedOfficer: user!.id }).select("_id").lean();
          query.report = { $in: assignedReports.map((report) => report._id) };
        }

        const referrals = await Referral.find(query)
          .populate("report", "trackingCode")
          .populate("createdBy", "name")
          .sort({ createdAt: -1 })
          .limit(200)
          .lean();
        return { referrals: referrals.map(serializeReferral) };
      });
      return NextResponse.json(payload, {
        headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
      });
    } catch (error) {
      console.error("GET /api/referrals error:", error);
      return NextResponse.json(
        { message: "Unable to load referrals." },
        { status: 500 },
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withApiTiming(request, "/api/referrals", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    const parsed = await readJsonBody<ReferralCreateBody>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    const reportId = body.reportId?.trim().toUpperCase() ?? "";
    const serviceName = body.serviceName?.trim() ?? "";
    const category = body.category?.trim() ?? "";
    const notes = body.notes?.trim() ?? "";

    if (!reportId) {
      return NextResponse.json({ message: "Select a case before creating a referral." }, { status: 400 });
    }

    if (!serviceName) {
      return NextResponse.json({ message: "Select a referral service." }, { status: 400 });
    }
    if (serviceName.length > SERVICE_NAME_MAX_LENGTH) {
      return NextResponse.json({ message: "Referral service name must be 120 characters or fewer." }, { status: 400 });
    }

    if (!isReferralCategory(category)) {
      return NextResponse.json({ message: "Select a valid referral category." }, { status: 400 });
    }
    if (notes.length > REFERRAL_NOTES_MAX_LENGTH) {
      return NextResponse.json({ message: "Referral notes must be 1000 characters or fewer." }, { status: 400 });
    }

    try {
      await connectToDatabase();
      const report = await Report.findOne({ trackingCode: reportId });
      if (!report) {
        return NextResponse.json({ message: "Case not found." }, { status: 404 });
      }
      if (!canAccessCase(user!, report)) return caseAccessDeniedResponse();

      const requestedSupport = report.report.supportNeeded ?? [];
      if (requestedSupport.includes("none") || !requestedSupport.includes(category)) {
        return NextResponse.json(
          { message: "Referral category must match the support requested in this case." },
          { status: 400 },
        );
      }

      const created = await Referral.create({
        report: report._id,
        serviceName,
        category,
        notes,
        createdBy: new mongoose.Types.ObjectId(user!.id),
      });
      clearServerCache("api:referrals");

      const referral = await Referral.findById(created._id)
        .populate("report", "trackingCode")
        .populate("createdBy", "name");

      if (!referral) {
        return NextResponse.json({ message: "Referral could not be loaded after creation." }, { status: 500 });
      }

      // Notify the assigned officer about the new referral
      if (report.assignedOfficer && String(report.assignedOfficer) !== user!.id) {
        await createNotification({
          userId: report.assignedOfficer,
          title: "New Referral Created",
          body: `${user!.name} created a ${category} referral to "${serviceName}" for case ${reportId}.`,
          href: `/dashboard/cases/${encodeURIComponent(reportId)}`,
        });
      }

      return NextResponse.json({ referral: serializeReferral(referral) }, { status: 201 });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to create referral." }, { status: 500 });
    }
  });
}
