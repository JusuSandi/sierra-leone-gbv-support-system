import { NextResponse } from "next/server";

export async function readJsonBody<T>(
  request: Request,
): Promise<{ ok: true; data: T } | { ok: false; response: NextResponse }> {
  try {
    return { ok: true, data: (await request.json()) as T };
  } catch {
    return {
      ok: false,
      response: NextResponse.json({ message: "Invalid JSON body." }, { status: 400 }),
    };
  }
}
