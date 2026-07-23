import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { getDashboardStatsPayload } from "@/lib/dashboard-stats-server";
import { withApiTiming } from "@/lib/performance";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/dashboard/stats", async () => {
    try {
      const { user, response } = await requireSession(request);
      if (response) return response;

      const statsPayload = await getDashboardStatsPayload(user!);
      return NextResponse.json(statsPayload, {
        headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
      });
    } catch (error: unknown) {
      const message = error instanceof Error ? error.message : "Unknown error";
      console.error("DASHBOARD LOG:", error);
      return NextResponse.json({ error: "Internal Server Error", message }, { status: 500 });
    }
  });
}
