import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import Notification from "@/models/Notification";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/notifications", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    await connectToDatabase();
    const notifications = await Notification.find({
      user: new mongoose.Types.ObjectId(user!.id),
    }).sort({ createdAt: -1 }).limit(100);

    return NextResponse.json({ notifications });
  });
}

export async function PATCH(request: NextRequest) {
  return withApiTiming(request, "/api/notifications", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    await connectToDatabase();
    await Notification.updateMany(
      { user: new mongoose.Types.ObjectId(user!.id), readAt: null },
      { readAt: new Date() },
    );

    return NextResponse.json({ ok: true });
  });
}
