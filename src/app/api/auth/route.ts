import { NextResponse, type NextRequest } from "next/server";
import { clearSessionResponse, createSessionResponse, getSessionUser, verifyPassword } from "@/lib/auth";
import { warmCommonCaches } from "@/lib/cache-warmup";
import { isDatabaseConnectionError } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { ensureDefaultAdmin } from "@/lib/seed";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import { rateLimit } from "@/lib/rate-limit";
import { readJsonBody } from "@/lib/request-json";
import { serializeSessionUser } from "@/lib/serializers";
import User from "@/models/User";

export const runtime = "nodejs";

function defaultAdminSession(email: string, password: string) {
  const adminEmail = normalizeEmail(process.env.DEFAULT_ADMIN_EMAIL ?? "");
  const adminPassword = process.env.DEFAULT_ADMIN_PASSWORD ?? "";
  const adminName = process.env.DEFAULT_ADMIN_NAME?.trim() || "System Super Admin";

  if (!adminEmail || !adminPassword || email !== adminEmail || password !== adminPassword) {
    return null;
  }

  return {
    id: "000000000000000000000001",
    name: adminName,
    email: adminEmail,
    role: "superadmin" as const,
    initials: getInitials(adminName),
    color: colorForIdentity(adminEmail),
  };
}

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/auth", async () => {
    const user = await getSessionUser(request);
    if (!user) {
      return NextResponse.json({ message: "Not signed in." }, { status: 401 });
    }

    return NextResponse.json({ user });
  });
}

export async function POST(request: NextRequest) {
  return withApiTiming(request, "/api/auth", async () => {
    const limited = rateLimit(request, "auth:login", { limit: 20, windowMs: 60_000 });
    if (limited) return limited;

    let email = "";
    let password = "";

    try {
      const parsed = await readJsonBody<{ email?: string; password?: string }>(request);
      if (!parsed.ok) return parsed.response;

      const body = parsed.data;
      email = normalizeEmail(body.email ?? "");
      password = body.password ?? "";

      if (!email || !password) {
        return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
      }

      await ensureDefaultAdmin();

      const user = await User.findOne({ email })
        .select("+passwordHash name email role status region initials color createdAt updatedAt")
        .lean();
      if (!user || !(await verifyPassword(password, user.passwordHash))) {
        return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
      }

      if (user.status !== "active") {
        return NextResponse.json({ message: "This account has been disabled." }, { status: 403 });
      }

      void User.updateOne({ _id: user._id }, { $set: { lastLoginAt: new Date() } }).catch((error) =>
        console.error("Unable to update last login time.", error),
      );

      const sessionUser = serializeSessionUser(user);
      const response = await createSessionResponse(sessionUser);
      void warmCommonCaches().catch((warmError) => console.error(warmError));
      return response;
    } catch (error) {
      console.error(error);
      if (isDatabaseConnectionError(error)) {
        const fallbackUser = defaultAdminSession(email, password);
        if (fallbackUser) {
          console.warn("MongoDB is unavailable; signing in with DEFAULT_ADMIN credentials for this session.");
          return createSessionResponse(fallbackUser);
        }

        return NextResponse.json(
          {
            message:
              "Database connection is unavailable. Check MongoDB Atlas network access, DNS, or use a direct MongoDB connection string.",
          },
          { status: 503 },
        );
      }

      return NextResponse.json({ message: "Unable to sign in right now." }, { status: 500 });
    }
  });
}

export async function DELETE(request: NextRequest) {
  return withApiTiming(request, "/api/auth", async () => clearSessionResponse());
}
