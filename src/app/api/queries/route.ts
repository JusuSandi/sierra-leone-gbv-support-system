import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { readJsonBody } from "@/lib/request-json";
import { serializeQuery } from "@/lib/serializers";
import { clearServerCache, getOrSetServerCache } from "@/lib/server-cache";
import ContactQuery from "@/models/ContactQuery";

export const runtime = "nodejs";

const categories = ["general", "partnership", "media", "feedback", "technical"] as const;
const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const ORGANIZATION_MAX_LENGTH = 120;
const MESSAGE_MAX_LENGTH = 2000;

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/queries", async () => {
    const { response } = await requireSession(request);
    if (response) return response;

    const payload = await getOrSetServerCache("api:queries:all", async () => {
      await connectToDatabase();
      const queries = await ContactQuery.find().sort({ submittedAt: -1 }).limit(500).lean();
      return { queries: queries.map(serializeQuery) };
    });
    return NextResponse.json(payload, {
      headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
    });
  });
}

export async function POST(request: NextRequest) {
  return withApiTiming(request, "/api/queries", async () => {
    try {
      const parsed = await readJsonBody<{
        name?: string;
        email?: string;
        organization?: string;
        category?: string;
        message?: string;
      }>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      const name = body.name?.trim() ?? "";
      const email = body.email?.trim().toLowerCase() ?? "";
      const message = body.message?.trim() ?? "";

      if (name.length < 2) {
        return NextResponse.json({ message: "Please tell us your name." }, { status: 400 });
      }
      if (name.length > NAME_MAX_LENGTH) {
        return NextResponse.json({ message: "Name must be 80 characters or fewer." }, { status: 400 });
      }
      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
      }
      if (email.length > EMAIL_MAX_LENGTH) {
        return NextResponse.json({ message: "Email must be 254 characters or fewer." }, { status: 400 });
      }
      if (message.length < 20) {
        return NextResponse.json({ message: "Please share a little more detail." }, { status: 400 });
      }
      if (message.length > MESSAGE_MAX_LENGTH) {
        return NextResponse.json({ message: "Message must be 2000 characters or fewer." }, { status: 400 });
      }

      const organization = body.organization?.trim() ?? "";
      if (organization.length > ORGANIZATION_MAX_LENGTH) {
        return NextResponse.json({ message: "Organization must be 120 characters or fewer." }, { status: 400 });
      }

      const category = body.category ?? "general";
      if (!categories.includes(category as (typeof categories)[number])) {
        return NextResponse.json({ message: "Select a valid inquiry category." }, { status: 400 });
      }

      await connectToDatabase();
      const created = await ContactQuery.create({
        name,
        email,
        organization,
        category: category as (typeof categories)[number],
        message,
        status: "new",
      });
      clearServerCache("api:queries");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ query: serializeQuery(created) }, { status: 201 });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to send your message right now." }, { status: 500 });
    }
  });
}
