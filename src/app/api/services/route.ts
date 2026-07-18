import { NextResponse, type NextRequest } from "next/server";
import { fallbackServices, getActiveServices } from "@/lib/service-directory-server";
import { isDatabaseConnectionError } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { getOrSetServerCache } from "@/lib/server-cache";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/services", async () => {
    const payload = await getOrSetServerCache("api:services:active", async () => {
      try {
        return { services: await getActiveServices() };
      } catch (error) {
        if (!isDatabaseConnectionError(error)) throw error;
        console.warn("MongoDB is unavailable; using the built-in service directory fallback.");
        return { services: fallbackServices() };
      }
    });

    return NextResponse.json(payload, {
      headers: { "Cache-Control": "public, max-age=60, stale-while-revalidate=120" },
    });
  });
}
