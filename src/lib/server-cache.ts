type CacheEntry<T> = {
  expiresAt: number;
  value: T;
};

declare global {
  var safePathServerCache: Map<string, CacheEntry<unknown>> | undefined;
}

const cache = globalThis.safePathServerCache ?? new Map<string, CacheEntry<unknown>>();
globalThis.safePathServerCache = cache;

export const SERVER_CACHE_TTL_MS = 60_000;

export function getServerCache<T>(key: string): T | null {
  const entry = cache.get(key);
  if (!entry) return null;

  if (entry.expiresAt <= Date.now()) {
    cache.delete(key);
    return null;
  }

  return entry.value as T;
}

export function setServerCache<T>(
  key: string,
  value: T,
  ttlMs = SERVER_CACHE_TTL_MS,
) {
  cache.set(key, {
    expiresAt: Date.now() + ttlMs,
    value,
  });
  return value;
}

export async function getOrSetServerCache<T>(
  key: string,
  load: () => Promise<T>,
  ttlMs = SERVER_CACHE_TTL_MS,
) {
  const entry = cache.get(key);
  if (entry) {
    if (entry.expiresAt > Date.now()) return entry.value as T;
    cache.delete(key);
  }
  return setServerCache(key, await load(), ttlMs);
}

export function clearServerCache(prefix?: string) {
  if (!prefix) {
    cache.clear();
    return;
  }

  for (const key of cache.keys()) {
    if (key.startsWith(prefix)) cache.delete(key);
  }
}
