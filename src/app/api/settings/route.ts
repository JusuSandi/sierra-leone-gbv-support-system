import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession, requireSuperAdmin } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeSystemSettings } from "@/lib/serializers";
import { clearServerCache, getOrSetServerCache } from "@/lib/server-cache";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import SystemSettings from "@/models/SystemSettings";

export const runtime = "nodejs";

function isValidOptionalEmail(email: string) {
  return !email || /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function readText(value: unknown, fallback: string) {
  return typeof value === "string" ? value.trim() : fallback;
}

function readNumber(value: unknown, fallback: number, min: number, max: number) {
  if (value === undefined) return fallback;
  const numeric = Number(value);
  if (!Number.isInteger(numeric) || numeric < min || numeric > max) return null;
  return numeric;
}

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/settings", async () => {
    try {
      const { response } = await requireSession(request);
      if (response) return response;

      const payload = await getOrSetServerCache("api:settings", async () => {
        await connectToDatabase();
        const settings = await getOrCreateSystemSettings();
        return { settings: serializeSystemSettings(settings) };
      });
      return NextResponse.json(payload, {
        headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
      });
    } catch (error) {
      console.error("GET /api/settings error:", error);
      return NextResponse.json(
        { message: "Unable to load settings." },
        { status: 500 },
      );
    }
  });
}

export async function PATCH(request: NextRequest) {
  return withApiTiming(request, "/api/settings", async () => {
    const { user, response } = await requireSuperAdmin(request);
    if (response) return response;

    try {
      await connectToDatabase();
      const current = await getOrCreateSystemSettings();
      const parsed = await readJsonBody<Record<string, unknown>>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      const organizationName = readText(body.organizationName, current.organizationName);
      const defaultRegion = readText(body.defaultRegion, current.defaultRegion);
      const emergencyContactEmail = readText(body.emergencyContactEmail, current.emergencyContactEmail).toLowerCase();
      const emergencyHotline = readText(body.emergencyHotline, current.emergencyHotline);
      const caseSlaHours = readNumber(body.caseSlaHours, current.caseSlaHours, 1, 168);
      const retentionYears = readNumber(body.retentionYears, current.retentionYears, 1, 25);

      if (organizationName.length < 2 || organizationName.length > 80) {
        return NextResponse.json({ message: "Organization name must be 2-80 characters." }, { status: 400 });
      }

      if (defaultRegion.length < 2 || defaultRegion.length > 80) {
        return NextResponse.json({ message: "Default region must be 2-80 characters." }, { status: 400 });
      }

      if (!isValidOptionalEmail(emergencyContactEmail)) {
        return NextResponse.json({ message: "Enter a valid emergency contact email." }, { status: 400 });
      }

      if (emergencyHotline.length > 40) {
        return NextResponse.json({ message: "Emergency hotline must be 40 characters or less." }, { status: 400 });
      }

      if (caseSlaHours === null) {
        return NextResponse.json({ message: "Urgent review target must be between 1 and 168 hours." }, { status: 400 });
      }

      if (retentionYears === null) {
        return NextResponse.json({ message: "Retention period must be between 1 and 25 years." }, { status: 400 });
      }

      const updated = await SystemSettings.findOneAndUpdate(
        { key: "global" },
        {
          $set: {
            organizationName,
            defaultRegion,
            emergencyContactEmail,
            emergencyHotline,
            caseSlaHours,
            retentionYears,
            allowCaseManagerAssignments: Boolean(body.allowCaseManagerAssignments),
            requireResolutionNotes: Boolean(body.requireResolutionNotes),
            notifyAdminsOnUrgentCases: Boolean(body.notifyAdminsOnUrgentCases),
            showServiceDirectory: Boolean(body.showServiceDirectory),
            maintenanceMode: Boolean(body.maintenanceMode),
            updatedBy: new mongoose.Types.ObjectId(user!.id),
          },
        },
        { returnDocument: "after", runValidators: true },
      );

      if (!updated) {
        return NextResponse.json({ message: "Settings not found." }, { status: 404 });
      }
      clearServerCache("api:settings");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ settings: serializeSystemSettings(updated) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to update settings." }, { status: 500 });
    }
  });
}
