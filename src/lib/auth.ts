import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import type { SessionUser } from "@/types";
import {
  getTokenFromRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
  toSessionUser,
  verifySessionToken,
} from "@/lib/session";

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
  const payload = await verifySessionToken(getTokenFromRequest(request));
  return payload ? toSessionUser(payload) : null;
}

export async function createSessionResponse(user: SessionUser, init?: ResponseInit) {
  const { token, maxAge } = await signSessionToken(user);
  const response = NextResponse.json({ user }, init);

  response.cookies.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge,
  });

  return response;
}

export function clearSessionResponse() {
  const response = NextResponse.json({ ok: true });
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: 0,
  });
  return response;
}

export async function requireSession(request: NextRequest) {
  const user = await getSessionUser(request);
  if (!user) {
    return {
      user: null,
      response: NextResponse.json({ message: "Authentication required." }, { status: 401 }),
    };
  }

  return { user, response: null };
}

export async function requireAdmin(request: NextRequest) {
  const { user, response } = await requireSession(request);
  if (response) return { user: null, response };

  if (user?.role !== "superadmin" && user?.role !== "admin") {
    return {
      user: null,
      response: NextResponse.json({ message: "Admin access required." }, { status: 403 }),
    };
  }

  return { user, response: null };
}
