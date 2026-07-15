import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeQuery } from "@/lib/serializers";
import ContactQuery from "@/models/ContactQuery";

export const runtime = "nodejs";

const categories = ["general", "partnership", "media", "feedback", "technical"] as const;

export async function GET(request: NextRequest) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();
  const queries = await ContactQuery.find().sort({ submittedAt: -1 }).limit(500);
  return NextResponse.json({ queries: queries.map(serializeQuery) });
}

export async function POST(request: NextRequest) {
  try {
    await connectToDatabase();
    const body = (await request.json()) as {
      name?: string;
      email?: string;
      organization?: string;
      category?: string;
      message?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = body.email?.trim().toLowerCase() ?? "";
    const message = body.message?.trim() ?? "";

    if (name.length < 2) {
      return NextResponse.json({ message: "Please tell us your name." }, { status: 400 });
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "Please enter a valid email address." }, { status: 400 });
    }
    if (message.length < 20) {
      return NextResponse.json({ message: "Please share a little more detail." }, { status: 400 });
    }

    const category: (typeof categories)[number] = categories.includes(
      body.category as (typeof categories)[number],
    )
      ? (body.category as (typeof categories)[number])
      : "general";

    const created = await ContactQuery.create({
      name,
      email,
      organization: body.organization?.trim() ?? "",
      category,
      message,
      status: "new",
    });

    return NextResponse.json({ query: serializeQuery(created) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to send your message right now." }, { status: 500 });
  }
}
