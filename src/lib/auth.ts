import bcrypt from "bcryptjs";
import { NextResponse, type NextRequest } from "next/server";
import type { SessionUser } from "@/types";
import { connectToDatabase, isDatabaseConnectionError } from "@/lib/mongodb";
import { timed } from "@/lib/performance";
import { serializeSessionUser } from "@/lib/serializers";
import {
  getTokenFromRequest,
  SESSION_COOKIE_NAME,
  signSessionToken,
  toSessionUser,
  verifySessionToken,
} from "@/lib/session";
import User from "@/models/User";

const SESSION_USER_CACHE_MS = Number(process.env.SESSION_USER_CACHE_MS ?? 60_000);
const sessionUserCache = new Map<string, { expiresAt: number; user: SessionUser }>();
const sessionUserInFlight = new Map<string, Promise<SessionUser | null>>();

export async function hashPassword(password: string) {
  return bcrypt.hash(password, 12);
}

export async function verifyPassword(password: string, passwordHash: string) {
  return bcrypt.compare(password, passwordHash);
}

export function clearSessionUserCache() {
  sessionUserCache.clear();
}

export async function getSessionUser(request: NextRequest): Promise<SessionUser | null> {
  const token = getTokenFromRequest(request);
  const payload = await timed("auth", "verify session token", () => verifySessionToken(token));
  if (!payload) return null;

  if (token) {
    const cached = sessionUserCache.get(token);
    if (cached && cached.expiresAt > Date.now()) return cached.user;
    if (cached) sessionUserCache.delete(token);

    const pending = sessionUserInFlight.get(token);
    if (pending) return pending;
  }

  const lookup = timed("auth", "load session user", async () => {
    try {
      await connectToDatabase();
      const user = await User.findOne({ _id: payload.id, status: "active" })
        .select("name email role status region initials color createdAt updatedAt")
        .lean();
      if (!user) return null;

      const sessionUser = serializeSessionUser(user);
      if (token) {
        sessionUserCache.set(token, {
          expiresAt: Date.now() + SESSION_USER_CACHE_MS,
          user: sessionUser,
        });
      }

      return sessionUser;
    } catch (error) {
      if (!isDatabaseConnectionError(error)) throw error;

      const sessionUser = toSessionUser(payload);
      console.warn("MongoDB is unavailable; using the signed session token for this auth check.");
      if (token) {
        sessionUserCache.set(token, {
          expiresAt: Date.now() + SESSION_USER_CACHE_MS,
          user: sessionUser,
        });
      }
      return sessionUser;
    }
  });

  if (!token) return lookup;

  sessionUserInFlight.set(token, lookup);
  try {
    return await lookup;
  } finally {
    sessionUserInFlight.delete(token);
  }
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

  sessionUserCache.set(token, {
    expiresAt: Date.now() + SESSION_USER_CACHE_MS,
    user,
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

export async function requireSuperAdmin(request: NextRequest) {
  const { user, response } = await requireSession(request);
  if (response) return { user: null, response };

  if (user?.role !== "superadmin") {
    return {
      user: null,
      response: NextResponse.json({ message: "Super admin access required." }, { status: 403 }),
    };
  }

  return { user, response: null };
}
