import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeQuery } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import ContactQuery from "@/models/ContactQuery";
import type { QueryStatus } from "@/types";

export const runtime = "nodejs";

const statuses: QueryStatus[] = ["new", "in-progress", "resolved"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ queryId: string }> },
) {
  return withApiTiming(request, "/api/queries/[queryId]", async () => {
    const { response } = await requireSession(request);
    if (response) return response;

    const { queryId } = await context.params;
    if (!mongoose.Types.ObjectId.isValid(queryId)) {
      return NextResponse.json({ message: "Invalid query." }, { status: 400 });
    }

    const parsed = await readJsonBody<{ status?: QueryStatus }>(request);
    if (!parsed.ok) return parsed.response;
    const body = parsed.data;

    if (!body.status || !statuses.includes(body.status)) {
      return NextResponse.json({ message: "Invalid query status." }, { status: 400 });
    }

    await connectToDatabase();
    const query = await ContactQuery.findByIdAndUpdate(
      queryId,
      { status: body.status },
      { new: true },
    );

    if (!query) {
      return NextResponse.json({ message: "Query not found." }, { status: 404 });
    }

    clearServerCache("api:queries");
    clearServerCache("api:dashboard-stats");

    return NextResponse.json({ query: serializeQuery(query) });
  });
}
