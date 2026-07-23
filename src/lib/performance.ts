import { NextResponse, type NextRequest } from "next/server";

type TimingMeta = Record<string, string | number | boolean | null | undefined>;

export function nowMs() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

export function formatMs(ms: number) {
  return `${ms >= 100 ? Math.round(ms) : ms.toFixed(1)}ms`;
}

function timingEnabled() {
  return process.env.PERF_TIMING_LOGS !== "off";
}

function metaText(meta?: TimingMeta) {
  if (!meta) return "";

  const parts = Object.entries(meta)
    .filter(([, value]) => value !== undefined && value !== null && value !== "")
    .map(([key, value]) => `${key}=${value}`);

  return parts.length ? ` ${parts.join(" ")}` : "";
}

export function logTiming(area: string, label: string, ms: number, meta?: TimingMeta) {
  if (!timingEnabled()) return;

  const slow = ms > 500 ? " slow=true" : "";
  console.info(`[perf:${area}] ${label} ${formatMs(ms)}${slow}${metaText(meta)}`);
}

export async function timed<T>(
  area: string,
  label: string,
  task: () => Promise<T>,
  meta?: TimingMeta,
) {
  const started = nowMs();

  try {
    const value = await task();
    logTiming(area, label, nowMs() - started, meta);
    return value;
  } catch (error) {
    logTiming(area, label, nowMs() - started, {
      ...meta,
      error: error instanceof Error ? error.name : "unknown",
    });
    throw error;
  }
}

export async function withApiTiming(
  request: NextRequest | Request,
  route: string,
  handler: () => Promise<NextResponse>,
) {
  const started = nowMs();

  try {
    const response = await handler();
    const duration = nowMs() - started;

    response.headers.set("Server-Timing", `app;dur=${duration.toFixed(1)}`);
    response.headers.set("X-Response-Time", formatMs(duration));
    logTiming("api", `${request.method} ${route}`, duration, { status: response.status });

    return response;
  } catch (error) {
    logTiming("api", `${request.method} ${route}`, nowMs() - started, {
      status: 500,
      error: error instanceof Error ? error.name : "unknown",
    });
    throw error;
  }
}
