import { NextResponse, type NextRequest } from "next/server";
import { requireAdmin, requireSession, hashPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDefaultAdmin } from "@/lib/seed";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import { serializeUser } from "@/lib/serializers";
import User from "@/models/User";

export const runtime = "nodejs";

export async function GET(request: NextRequest) {
  const { response } = await requireSession(request);
  if (response) return response;

  await ensureDefaultAdmin();
  await connectToDatabase();

  const users = await User.find({ status: "active" }).sort({ role: 1, name: 1 });
  return NextResponse.json({ users: users.map(serializeUser) });
}

export async function POST(request: NextRequest) {
  const { user: admin, response } = await requireAdmin(request);
  if (response) return response;

  try {
    await ensureDefaultAdmin();
    await connectToDatabase();

    const body = (await request.json()) as {
      name?: string;
      email?: string;
      password?: string;
      region?: string;
    };

    const name = body.name?.trim() ?? "";
    const email = normalizeEmail(body.email ?? "");
    const password = body.password ?? "";
    const region = body.region?.trim() || "National";

    if (name.length < 2) {
      return NextResponse.json({ message: "Officer name is required." }, { status: 400 });
    }

    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return NextResponse.json({ message: "A valid email is required." }, { status: 400 });
    }

    if (password.length < 6) {
      return NextResponse.json({ message: "Password must be at least 6 characters." }, { status: 400 });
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

    return NextResponse.json({ user: serializeUser(officer) }, { status: 201 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: "Unable to create officer." }, { status: 500 });
  }
}
