import { NextResponse, type NextRequest } from "next/server";
import mongoose from "mongoose";
import { clearSessionUserCache, requireSuperAdmin, hashPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import { readJsonBody } from "@/lib/request-json";
import { serializeUser } from "@/lib/serializers";
import { clearServerCache } from "@/lib/server-cache";
import User from "@/models/User";
import type { UserRole } from "@/types";

export const runtime = "nodejs";

const roles: UserRole[] = ["superadmin", "admin", "case-manager"];
const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MAX_LENGTH = 128;
const REGION_MAX_LENGTH = 80;

function isValidEmail(email: string) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

async function activeSuperAdminCount() {
  return User.countDocuments({ role: "superadmin", status: "active" });
}

export async function PATCH(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  return withApiTiming(request, "/api/users/[userId]", async () => {
    const { response } = await requireSuperAdmin(request);
    if (response) return response;

    try {
      await connectToDatabase();

      const { userId } = await context.params;
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return NextResponse.json({ message: "Invalid official." }, { status: 400 });
      }

      const parsed = await readJsonBody<{
        name?: string;
        email?: string;
        password?: string;
        region?: string;
        role?: UserRole;
      }>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      const official = await User.findOne({ _id: userId, status: "active" });
      if (!official) {
        return NextResponse.json({ message: "Official not found." }, { status: 404 });
      }

      if (body.name !== undefined) {
        const name = body.name.trim();
        if (name.length < 2) {
          return NextResponse.json({ message: "Official name is required." }, { status: 400 });
        }
        if (name.length > NAME_MAX_LENGTH) {
          return NextResponse.json({ message: "Official name must be 80 characters or fewer." }, { status: 400 });
        }
        official.name = name;
        official.initials = getInitials(name);
      }

      if (body.email !== undefined) {
        const email = normalizeEmail(body.email);
        if (!isValidEmail(email)) {
          return NextResponse.json({ message: "A valid email is required." }, { status: 400 });
        }
        if (email.length > EMAIL_MAX_LENGTH) {
          return NextResponse.json({ message: "Email must be 254 characters or fewer." }, { status: 400 });
        }

        const existing = await User.exists({ email, _id: { $ne: official._id } });
        if (existing) {
          return NextResponse.json({ message: "An official with this email already exists." }, { status: 409 });
        }

        official.email = email;
        official.color = colorForIdentity(email);
      }

      if (body.region !== undefined) {
        const region = body.region.trim() || "National";
        if (region.length > REGION_MAX_LENGTH) {
          return NextResponse.json({ message: "Region must be 80 characters or fewer." }, { status: 400 });
        }
        official.region = region;
      }

      if (body.role !== undefined) {
        if (!roles.includes(body.role)) {
          return NextResponse.json({ message: "Invalid official role." }, { status: 400 });
        }

        if (official.role === "superadmin" && body.role !== "superadmin" && (await activeSuperAdminCount()) <= 1) {
          return NextResponse.json(
            { message: "At least one active super admin must remain." },
            { status: 400 },
          );
        }

        official.role = body.role;
      }

      if (body.password) {
        if (body.password.length < 6) {
          return NextResponse.json({ message: "Password must be at least 6 characters." }, { status: 400 });
        }
        if (body.password.length > PASSWORD_MAX_LENGTH) {
          return NextResponse.json({ message: "Password must be 128 characters or fewer." }, { status: 400 });
        }
        official.passwordHash = await hashPassword(body.password);
      }

      await official.save();
      clearSessionUserCache();
      clearServerCache("api:users");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ user: serializeUser(official) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to update this official." }, { status: 500 });
    }
  });
}

export async function DELETE(
  request: NextRequest,
  context: { params: Promise<{ userId: string }> },
) {
  return withApiTiming(request, "/api/users/[userId]", async () => {
    const { user: superAdmin, response } = await requireSuperAdmin(request);
    if (response) return response;

    try {
      await connectToDatabase();

      const { userId } = await context.params;
      if (!mongoose.Types.ObjectId.isValid(userId)) {
        return NextResponse.json({ message: "Invalid official." }, { status: 400 });
      }

      if (superAdmin!.id === userId) {
        return NextResponse.json({ message: "You cannot delete your own account." }, { status: 400 });
      }

      const official = await User.findOne({ _id: userId, status: "active" });
      if (!official) {
        return NextResponse.json({ message: "Official not found." }, { status: 404 });
      }

      if (official.role === "superadmin" && (await activeSuperAdminCount()) <= 1) {
        return NextResponse.json(
          { message: "At least one active super admin must remain." },
          { status: 400 },
        );
      }

      official.status = "disabled";
      await official.save();
      clearSessionUserCache();
      clearServerCache("api:users");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ user: serializeUser(official) });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to delete this official." }, { status: 500 });
    }
  });
}
