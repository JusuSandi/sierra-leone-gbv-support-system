import type { NextRequest } from "next/server";
import type { SessionUser } from "@/types";

export const SESSION_COOKIE_NAME = "gbv_officer_session";

const encoder = new TextEncoder();
const decoder = new TextDecoder();
const signingKeyCache = new Map<string, Promise<CryptoKey>>();

export interface SessionPayload extends SessionUser {
  sub: string;
  iat: number;
  exp: number;
}

function bytesToBase64Url(bytes: Uint8Array) {
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/g, "");
}

function base64UrlToBytes(value: string) {
  const padded = value.replace(/-/g, "+").replace(/_/g, "/").padEnd(Math.ceil(value.length / 4) * 4, "=");
  const binary = atob(padded);
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

function encodeJson(value: unknown) {
  return bytesToBase64Url(encoder.encode(JSON.stringify(value)));
}

function decodeJson<T>(value: string): T {
  return JSON.parse(decoder.decode(base64UrlToBytes(value))) as T;
}

function timingSafeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let result = 0;
  for (let i = 0; i < a.length; i++) result |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return result === 0;
}

async function getSigningKey(secret: string) {
  const cached = signingKeyCache.get(secret);
  if (cached) return cached;

  const key = crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"],
  );
  signingKeyCache.set(secret, key);
  return key;
}

export function parseExpiresIn(value = process.env.JWT_EXPIRES_IN ?? "7d") {
  const trimmed = String(value).trim();
  const match = trimmed.match(/^(\d+)\s*([smhd])?$/i);
  if (!match) return 60 * 60 * 24 * 7;

  const amount = Number(match[1]);
  const unit = (match[2] ?? "s").toLowerCase();
  const multipliers: Record<string, number> = {
    s: 1,
    m: 60,
    h: 60 * 60,
    d: 60 * 60 * 24,
  };

  return amount * multipliers[unit];
}

export async function signSessionToken(user: SessionUser) {
  const secret = process.env.JWT_SECRET;
  if (!secret) throw new Error("Missing JWT_SECRET in .env.local");

  const now = Math.floor(Date.now() / 1000);
  const maxAge = parseExpiresIn();
  const payload: SessionPayload = {
    ...user,
    sub: user.id,
    iat: now,
    exp: now + maxAge,
  };

  const header = encodeJson({ alg: "HS256", typ: "JWT" });
  const body = encodeJson(payload);
  const signingInput = `${header}.${body}`;
  const key = await getSigningKey(secret);
  const signature = await crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));

  return {
    token: `${signingInput}.${bytesToBase64Url(new Uint8Array(signature))}`,
    maxAge,
    expiresAt: payload.exp,
  };
}

export async function verifySessionToken(token?: string | null) {
  const secret = process.env.JWT_SECRET;
  if (!secret || !token) return null;

  const parts = token.split(".");
  if (parts.length !== 3) return null;

  const [header, body, signature] = parts;
  const signingInput = `${header}.${body}`;
  const key = await getSigningKey(secret);
  const expected = await crypto.subtle.sign("HMAC", key, encoder.encode(signingInput));
  const expectedSignature = bytesToBase64Url(new Uint8Array(expected));

  if (!timingSafeEqual(signature, expectedSignature)) return null;

  try {
    const payload = decodeJson<SessionPayload>(body);
    if (!payload.exp || payload.exp < Math.floor(Date.now() / 1000)) return null;
    return payload;
  } catch {
    return null;
  }
}

export function getTokenFromRequest(request: NextRequest) {
  return request.cookies.get(SESSION_COOKIE_NAME)?.value ?? null;
}

export function toSessionUser(payload: SessionPayload): SessionUser {
  return {
    id: payload.id,
    name: payload.name,
    email: payload.email,
    role: payload.role,
    initials: payload.initials,
    color: payload.color,
  };
}
