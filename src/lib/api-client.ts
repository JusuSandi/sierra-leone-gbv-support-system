type ApiOptions = Omit<RequestInit, "body"> & {
  body?: unknown;
};

const GET_CACHE_TTL_MS = 30_000;
const getCache = new Map<string, { expiresAt: number; payload: unknown }>();
const getInFlight = new Map<string, Promise<unknown>>();

function methodFor(options: ApiOptions) {
  return (options.method ?? "GET").toUpperCase();
}

function isCacheableGet(url: string, options: ApiOptions) {
  if (methodFor(options) !== "GET" || options.body !== undefined) return false;
  return [
    "/api/dashboard/stats",
    "/api/auth",
    "/api/reports",
    "/api/users",
    "/api/settings",
    "/api/referrals",
    "/api/queries",
    "/api/services",
  ].some((path) => url === path || url.startsWith(`${path}?`));
}

function clearGetCache() {
  getCache.clear();
  getInFlight.clear();
}

function clientNow() {
  return typeof performance !== "undefined" ? performance.now() : Date.now();
}

function logApiTiming(url: string, ms: number, detail: string) {
  if (typeof console === "undefined") return;
  console.info(`[perf:api-client] ${url} ${ms.toFixed(1)}ms ${detail}`);
}

export class ApiError extends Error {
  status: number;

  constructor(message: string, status: number) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export async function apiRequest<T>(url: string, options: ApiOptions = {}): Promise<T> {
  const cacheKey = typeof url === "string" ? url : "";
  const cacheable = cacheKey ? isCacheableGet(cacheKey, options) : false;
  const started = clientNow();

  if (cacheable) {
    const cached = getCache.get(cacheKey);
    if (cached && cached.expiresAt > Date.now()) {
      logApiTiming(cacheKey, clientNow() - started, "cache=hit");
      return cached.payload as T;
    }
    if (cached) getCache.delete(cacheKey);

    const pending = getInFlight.get(cacheKey);
    if (pending) {
      const payload = await pending;
      logApiTiming(cacheKey, clientNow() - started, "cache=in-flight");
      return payload as T;
    }
  }

  const headers = new Headers(options.headers);
  if (options.body !== undefined) headers.set("Content-Type", "application/json");
  if (!headers.has("Accept")) headers.set("Accept", "application/json");

  const request = fetch(url, {
    ...options,
    headers,
    credentials: "include",
    body: options.body === undefined ? undefined : JSON.stringify(options.body),
  }).then(async (response) => {
    const contentType = response.headers.get("content-type") ?? "";
    const payload = contentType.includes("application/json") ? await response.json() : null;

    if (!response.ok) {
      throw new ApiError(payload?.message ?? "Request failed.", response.status);
    }

    return payload;
  });

  if (cacheable) getInFlight.set(cacheKey, request);

  let payload: unknown;
  try {
    payload = await request;
  } finally {
    if (cacheable) getInFlight.delete(cacheKey);
  }

  if (methodFor(options) !== "GET") clearGetCache();
  if (cacheable) {
    getCache.set(cacheKey, {
      expiresAt: Date.now() + GET_CACHE_TTL_MS,
      payload,
    });
  }

  logApiTiming(cacheKey || url, clientNow() - started, "cache=miss");
  return payload as T;
}
