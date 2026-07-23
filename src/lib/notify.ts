import mongoose from "mongoose";
import Notification from "@/models/Notification";

/**
 * Create a notification for a user. Safe to call — errors are logged but never thrown
 * so that notification failures never block the main operation.
 */
export async function createNotification(input: {
  userId: string | mongoose.Types.ObjectId;
  title: string;
  body: string;
  href?: string;
}) {
  try {
    const userId =
      input.userId instanceof mongoose.Types.ObjectId
        ? input.userId
        : new mongoose.Types.ObjectId(input.userId);

    await Notification.create({
      user: userId,
      title: input.title,
      body: input.body,
      href: input.href ?? "",
    });
  } catch (error) {
    // Never block the main request because of a notification failure
    console.error("Failed to create notification:", error);
  }
}

/**
 * Notify all active officers (optionally filtered by role) about an event.
 */
export async function notifyOfficers(input: {
  title: string;
  body: string;
  href?: string;
  excludeUserId?: string;
  roles?: string[];
}) {
  try {
    // Import User model dynamically to avoid circular dependencies
    const { default: User } = await import("@/models/User");

    const query: Record<string, unknown> = { status: "active" };
    if (input.roles && input.roles.length > 0) {
      query.role = { $in: input.roles };
    }
    if (input.excludeUserId) {
      query._id = { $ne: new mongoose.Types.ObjectId(input.excludeUserId) };
    }

    const officers = await User.find(query).select("_id").lean();

    if (officers.length === 0) return;

    const notifications = officers.map((officer: { _id: mongoose.Types.ObjectId }) => ({
      user: officer._id,
      title: input.title,
      body: input.body,
      href: input.href ?? "",
    }));

    await Notification.insertMany(notifications);
  } catch (error) {
    console.error("Failed to notify officers:", error);
  }
}