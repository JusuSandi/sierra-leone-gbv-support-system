import { NextResponse, type NextRequest } from "next/server";
import { clearSessionResponse, createSessionResponse, getSessionUser, verifyPassword } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { ensureDefaultAdmin } from "@/lib/seed";
import { normalizeEmail } from "@/lib/identity";
import { serializeSessionUser } from "@/lib/serializers";
import User from "@/models/User";

export const runtime = "nodejs";

function isMongoNetworkError(error: unknown) {
  return (
    error instanceof Error &&
    (error.name === "MongooseServerSelectionError" ||
      error.message.includes("Could not connect to any servers in your MongoDB Atlas cluster"))
  );
}

export async function GET(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    return NextResponse.json({ message: "Not signed in." }, { status: 401 });
  }

  return NextResponse.json({ user });
}

export async function POST(request: NextRequest) {
  try {
    await ensureDefaultAdmin();
    await connectToDatabase();

    const body = (await request.json()) as { email?: string; password?: string };
    const email = normalizeEmail(body.email ?? "");
    const password = body.password ?? "";

    if (!email || !password) {
      return NextResponse.json({ message: "Email and password are required." }, { status: 400 });
    }

    const user = await User.findOne({ email }).select("+passwordHash");
    if (!user || !(await verifyPassword(password, user.passwordHash))) {
      return NextResponse.json({ message: "Invalid email or password." }, { status: 401 });
    }

    if (user.status !== "active") {
      return NextResponse.json({ message: "This account has been disabled." }, { status: 403 });
    }

    user.lastLoginAt = new Date();
    await user.save();

    return createSessionResponse(serializeSessionUser(user));
  } catch (error) {
    console.error(error);
    if (isMongoNetworkError(error)) {
      return NextResponse.json(
        {
          message:
            "MongoDB Atlas is blocking this server. Add this machine's IP address in Atlas Network Access and try again.",
        },
        { status: 503 },
      );
    }

    return NextResponse.json({ message: "Unable to sign in right now." }, { status: 500 });
  }
}

export async function DELETE() {
  return clearSessionResponse();
}
