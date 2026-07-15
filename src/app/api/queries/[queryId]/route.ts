import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeQuery } from "@/lib/serializers";
import ContactQuery from "@/models/ContactQuery";
import type { QueryStatus } from "@/types";

export const runtime = "nodejs";

const statuses: QueryStatus[] = ["new", "in-progress", "resolved"];

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ queryId: string }> },
) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();
  const { queryId } = await context.params;
  const body = (await request.json()) as { status?: QueryStatus };

  if (!body.status || !statuses.includes(body.status)) {
    return NextResponse.json({ message: "Invalid query status." }, { status: 400 });
  }

  const query = await ContactQuery.findByIdAndUpdate(
    queryId,
    { status: body.status },
    { new: true },
  );

  if (!query) {
    return NextResponse.json({ message: "Query not found." }, { status: 404 });
  }

  return NextResponse.json({ query: serializeQuery(query) });
}
