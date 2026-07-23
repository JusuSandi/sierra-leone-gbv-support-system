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

    const { searchParams } = new URL(request.url);
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    await connectToDatabase();
    const query: Record<string, unknown> = {
      user: new mongoose.Types.ObjectId(user!.id),
    };
    if (unreadOnly) {
      query.readAt = null;
    }

    const notifications = await Notification.find(query)
      .sort({ createdAt: -1 })
      .limit(200);

    return NextResponse.json({ notifications });
  });
}

/** Mark all or selected notifications as read */
export async function PATCH(request: NextRequest) {
  return withApiTiming(request, "/api/notifications", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    const body = await request.json().catch(() => ({}));

    await connectToDatabase();

    if (body.notificationId) {
      // Mark a single notification as read
      await Notification.updateOne(
        {
          _id: new mongoose.Types.ObjectId(body.notificationId),
          user: new mongoose.Types.ObjectId(user!.id),
          readAt: null,
        },
        { readAt: new Date() },
      );
    } else {
      // Mark all unread notifications as read
      await Notification.updateMany(
        { user: new mongoose.Types.ObjectId(user!.id), readAt: null },
        { readAt: new Date() },
      );
    }

    return NextResponse.json({ ok: true });
  });
}

/** Delete notifications */
export async function DELETE(request: NextRequest) {
  return withApiTiming(request, "/api/notifications", async () => {
    const { user, response } = await requireSession(request);
    if (response) return response;

    const body = await request.json().catch(() => ({}));

    await connectToDatabase();

    if (body.notificationId) {
      // Delete a single notification
      await Notification.deleteOne({
        _id: new mongoose.Types.ObjectId(body.notificationId),
        user: new mongoose.Types.ObjectId(user!.id),
      });
    } else if (body.deleteAll) {
      // Delete all notifications for the user
      await Notification.deleteMany({
        user: new mongoose.Types.ObjectId(user!.id),
      });
    } else if (body.deleteRead) {
      // Delete all read notifications
      await Notification.deleteMany({
        user: new mongoose.Types.ObjectId(user!.id),
        readAt: { $ne: null },
      });
    }

    return NextResponse.json({ ok: true });
  });
}
