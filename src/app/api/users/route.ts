import { NextResponse, type NextRequest } from "next/server";
import { clearSessionUserCache, requireAdmin, requireSession, hashPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { withApiTiming } from "@/lib/performance";
import { ensureDefaultAdmin } from "@/lib/seed";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import { readJsonBody } from "@/lib/request-json";
import { serializeUser } from "@/lib/serializers";
import { clearServerCache, getOrSetServerCache } from "@/lib/server-cache";
import User from "@/models/User";

export const runtime = "nodejs";

const NAME_MAX_LENGTH = 80;
const EMAIL_MAX_LENGTH = 254;
const PASSWORD_MAX_LENGTH = 128;
const REGION_MAX_LENGTH = 80;

export async function GET(request: NextRequest) {
  return withApiTiming(request, "/api/users", async () => {
    try {
      const { response } = await requireSession(request);
      if (response) return response;

      const payload = await getOrSetServerCache("api:users:active", async () => {
        await ensureDefaultAdmin();
        const users = await User.find({ status: "active" }).sort({ role: 1, name: 1 }).lean();
        return { users: users.map(serializeUser) };
      });
      return NextResponse.json(payload, {
        headers: { "Cache-Control": "private, max-age=60, stale-while-revalidate=120" },
      });
    } catch (error) {
      console.error("GET /api/users error:", error);
      return NextResponse.json(
        { message: "Unable to load officers." },
        { status: 500 },
      );
    }
  });
}

export async function POST(request: NextRequest) {
  return withApiTiming(request, "/api/users", async () => {
    const { user: admin, response } = await requireAdmin(request);
    if (response) return response;

    try {
      await ensureDefaultAdmin();
      await connectToDatabase();

      const parsed = await readJsonBody<{
        name?: string;
        email?: string;
        password?: string;
        region?: string;
      }>(request);
      if (!parsed.ok) return parsed.response;
      const body = parsed.data;

      const name = body.name?.trim() ?? "";
      const email = normalizeEmail(body.email ?? "");
      const password = body.password ?? "";
      const region = body.region?.trim() || "National";

      if (name.length < 2) {
        return NextResponse.json({ message: "Officer name is required." }, { status: 400 });
      }
      if (name.length > NAME_MAX_LENGTH) {
        return NextResponse.json({ message: "Officer name must be 80 characters or fewer." }, { status: 400 });
      }

      if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        return NextResponse.json({ message: "A valid email is required." }, { status: 400 });
      }
      if (email.length > EMAIL_MAX_LENGTH) {
        return NextResponse.json({ message: "Email must be 254 characters or fewer." }, { status: 400 });
      }

      if (password.length < 6) {
        return NextResponse.json({ message: "Password must be at least 6 characters." }, { status: 400 });
      }
      if (password.length > PASSWORD_MAX_LENGTH) {
        return NextResponse.json({ message: "Password must be 128 characters or fewer." }, { status: 400 });
      }
      if (region.length > REGION_MAX_LENGTH) {
        return NextResponse.json({ message: "Region must be 80 characters or fewer." }, { status: 400 });
      }

      const exists = await User.exists({ email });
      if (exists) {
        return NextResponse.json({ message: "An officer with this email already exists." }, { status: 409 });
      }

      const officer = await User.create({
        name,
        email,
        passwordHash: await hashPassword(password),
        role: "case-manager",
        status: "active",
        region,
        initials: getInitials(name),
        color: colorForIdentity(email),
        createdBy: admin!.id,
      });
      clearSessionUserCache();
      clearServerCache("api:users");
      clearServerCache("api:dashboard-stats");

      return NextResponse.json({ user: serializeUser(officer) }, { status: 201 });
    } catch (error) {
      console.error(error);
      return NextResponse.json({ message: "Unable to create officer." }, { status: 500 });
    }
  });
}
