import dns from "node:dns";
import { Resolver } from "node:dns/promises";
import type { LookupFunction } from "node:net";
import mongoose from "mongoose";
import { logTiming, nowMs, timed } from "@/lib/performance";

type MongooseCache = {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
  dbName: string | null;
};

declare global {
  var mongooseCache: MongooseCache | undefined;
}

const cached: MongooseCache = globalThis.mongooseCache ?? {
  conn: null,
  promise: null,
  dbName: null,
};

cached.dbName ??= null;
globalThis.mongooseCache = cached;

const DATABASE_NAME = "Gender_Based_Reporting_System";
const CONNECTION_TIMEOUT_MS = Number(process.env.MONGODB_CONNECT_TIMEOUT_MS ?? 10000);
const SOCKET_TIMEOUT_MS = Number(process.env.MONGODB_SOCKET_TIMEOUT_MS ?? 30000);
const DOH_TIMEOUT_MS = Number(process.env.MONGODB_DOH_TIMEOUT_MS ?? 3000);
const MAX_CONNECT_RETRIES = 3;
const CONNECT_RETRY_DELAY_MS = 1000;
const MAX_POOL_SIZE = readIntegerEnv("MONGODB_MAX_POOL_SIZE", 50, 1);
const MIN_POOL_SIZE = Math.min(readIntegerEnv("MONGODB_MIN_POOL_SIZE", 0, 0), MAX_POOL_SIZE);
const DEFAULT_DNS_SERVERS = ["8.8.8.8", "1.1.1.1"];
const DEFAULT_DOH_ENDPOINT = "https://dns.google/resolve";
const DNS_RECORD_TYPES = {
  A: 1,
  AAAA: 28,
  SRV: 33,
} as const;

type DnsRecordType = keyof typeof DNS_RECORD_TYPES;
type DnsOverHttpsAnswer = {
  TTL?: number;
  data: string;
  type: number;
};
type DnsOverHttpsResponse = {
  Answer?: DnsOverHttpsAnswer[];
  Comment?: string;
  Status?: number;
};
type CachedDohAnswers = {
  answers: DnsOverHttpsAnswer[];
  expiresAt: number;
};
type MongooseTimingContext = {
  __safePathPerfStart?: number;
  op?: string;
  model?: { modelName?: string } | (() => { modelName?: string });
  _model?: { modelName?: string };
  collection?: { name?: string };
  constructor?: { modelName?: string };
};
type MongooseHookNext = () => void;
type MongooseHookErrorNext = (error: Error) => void;
type MongooseSchemaWithHooks = {
  pre(pattern: RegExp | string, fn: (this: MongooseTimingContext, next?: MongooseHookNext) => void): void;
  post(
    pattern: RegExp | string,
    fn: (this: MongooseTimingContext, result: unknown, next?: MongooseHookNext) => void,
  ): void;
  post(
    pattern: RegExp | string,
    fn: (
      this: MongooseTimingContext,
      error: Error,
      result: unknown,
      next?: MongooseHookErrorNext,
    ) => void,
  ): void;
};

let configuredDnsServersKey: string | null = null;
let mongoLookup: LookupFunction | undefined;
const dohCache = new Map<string, CachedDohAnswers>();

function readIntegerEnv(name: string, fallback: number, minimum: number) {
  const raw = process.env[name];
  if (!raw) return fallback;

  const value = Number(raw);
  return Number.isFinite(value) && value >= minimum ? Math.trunc(value) : fallback;
}

function getMongooseModelName(context: MongooseTimingContext) {
  const model = context.model;
  if (typeof model === "function") {
    try {
      return model()?.modelName ?? "mongoose";
    } catch {
      return "mongoose";
    }
  }

  return (
    model?.modelName ??
    context._model?.modelName ??
    context.collection?.name ??
    context.constructor?.modelName ??
    "mongoose"
  );
}

function maybeNext(next?: MongooseHookNext) {
  if (typeof next === "function") next();
}

function maybeNextError(error: Error, next?: MongooseHookErrorNext) {
  if (typeof next === "function") next(error);
}

function installMongooseTimingPlugin() {
  const globalKey = "__safePathMongooseTimingPluginInstalled";
  const globalState = globalThis as typeof globalThis & Record<string, boolean | undefined>;
  if (globalState[globalKey]) return;

  const timedOps =
    /^(aggregate|count|countDocuments|deleteMany|deleteOne|estimatedDocumentCount|exists|find|findOne|findOneAndDelete|findOneAndReplace|findOneAndUpdate|replaceOne|update|updateMany|updateOne)$/;

  mongoose.plugin((schema) => {
    const timedSchema = schema as unknown as MongooseSchemaWithHooks;

    timedSchema.pre(timedOps, function (this: MongooseTimingContext, next) {
      this.__safePathPerfStart = nowMs();
      maybeNext(next);
    });

    timedSchema.post(timedOps, function (this: MongooseTimingContext, _result, next) {
      const started = this.__safePathPerfStart;
      if (started) {
        logTiming("db", `${getMongooseModelName(this)}.${this.op ?? "query"}`, nowMs() - started);
      }
      maybeNext(next);
    });

    timedSchema.post(
      timedOps,
      function (
        this: MongooseTimingContext,
        error: Error,
        _result: unknown,
        next?: MongooseHookErrorNext,
      ) {
      const started = this.__safePathPerfStart;
      if (started) {
        logTiming("db", `${getMongooseModelName(this)}.${this.op ?? "query"}`, nowMs() - started, {
          error: error.name,
        });
      }
      maybeNextError(error, next);
      },
    );

    timedSchema.pre("save", function (this: MongooseTimingContext, next) {
      this.__safePathPerfStart = nowMs();
      maybeNext(next);
    });

    timedSchema.post("save", function (this: MongooseTimingContext, _doc, next) {
      const started = this.__safePathPerfStart;
      if (started) {
        logTiming("db", `${getMongooseModelName(this)}.save`, nowMs() - started);
      }
      maybeNext(next);
    });

    timedSchema.post(
      "save",
      function (
        this: MongooseTimingContext,
        error: Error,
        _doc: unknown,
        next?: MongooseHookErrorNext,
      ) {
      const started = this.__safePathPerfStart;
      if (started) {
        logTiming("db", `${getMongooseModelName(this)}.save`, nowMs() - started, {
          error: error.name,
        });
      }
      maybeNextError(error, next);
      },
    );
  });

  globalState[globalKey] = true;
}

installMongooseTimingPlugin();

function getMongoDnsServers() {
  const configuredServers = process.env.MONGODB_DNS_SERVERS?.trim();
  if (configuredServers?.toLowerCase() === "system") return [];

  return (configuredServers ? configuredServers.split(",") : DEFAULT_DNS_SERVERS)
    .map((server) => server.trim())
    .filter(Boolean);
}

function normalizeDnsFamily(family: dns.LookupOptions["family"]) {
  if (family === "IPv4") return 4;
  if (family === "IPv6") return 6;
  return family === 4 || family === 6 ? family : 0;
}

function getDohEndpoint() {
  const endpoint = process.env.MONGODB_DOH_URL?.trim() ?? DEFAULT_DOH_ENDPOINT;
  const disabledValues = new Set(["", "off", "false", "system"]);
  return disabledValues.has(endpoint.toLowerCase()) ? null : endpoint;
}

async function resolveWithDoh(name: string, recordType: DnsRecordType) {
  const endpoint = getDohEndpoint();
  if (!endpoint) throw new Error("MongoDB DNS-over-HTTPS resolution is disabled.");

  const cacheKey = `${recordType}:${name}`;
  const cachedAnswers = dohCache.get(cacheKey);
  if (cachedAnswers && cachedAnswers.expiresAt > Date.now()) return cachedAnswers.answers;

  const url = new URL(endpoint);
  url.searchParams.set("name", name);
  url.searchParams.set("type", recordType);

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), DOH_TIMEOUT_MS);

  const response = await fetch(url, {
    headers: { accept: "application/dns-json" },
    signal: controller.signal,
  }).finally(() => clearTimeout(timeout));
  if (!response.ok) {
    throw new Error(`DNS-over-HTTPS request failed with status ${response.status}`);
  }

  const payload = (await response.json()) as DnsOverHttpsResponse;
  if (payload.Status && payload.Status !== 0) {
    throw new Error(payload.Comment ?? `DNS-over-HTTPS returned status ${payload.Status}`);
  }

  const answers =
    payload.Answer?.filter((answer) => answer.type === DNS_RECORD_TYPES[recordType]) ?? [];
  const ttlSeconds = Math.max(30, Math.min(...answers.map((answer) => answer.TTL ?? 60), 300));

  dohCache.set(cacheKey, {
    answers,
    expiresAt: Date.now() + ttlSeconds * 1000,
  });

  return answers;
}

async function resolveHostWithDoh(
  hostname: string,
  family: dns.LookupOptions["family"],
): Promise<dns.LookupAddress[]> {
  const normalizedFamily = normalizeDnsFamily(family);
  const recordType = normalizedFamily === 6 ? "AAAA" : "A";
  const answers = await resolveWithDoh(hostname, recordType);

  return answers.map((answer) => ({
    address: answer.data,
    family: recordType === "AAAA" ? 6 : 4,
  }));
}

function createMongoLookup(servers: string[]): LookupFunction {
  const resolver = new Resolver();
  resolver.setServers(servers);

  const resolveWithConfiguredDns = async (
    hostname: string,
    family: dns.LookupOptions["family"],
  ): Promise<dns.LookupAddress[]> => {
    const normalizedFamily = normalizeDnsFamily(family);

    if (normalizedFamily === 6) {
      const addresses = await resolver.resolve6(hostname);
      return addresses.map((address) => ({ address, family: 6 }));
    }

    const ipv4Addresses = await resolver.resolve4(hostname);
    return ipv4Addresses.map((address) => ({ address, family: 4 }));
  };

  return (hostname, options, callback) => {
    resolveHostWithDoh(hostname, options.family)
      .catch(() => resolveWithConfiguredDns(hostname, options.family))
      .then((addresses) => {
        if (options.all) {
          callback(null, addresses);
          return;
        }

        const [firstAddress] = addresses;
        if (!firstAddress) {
          callback(
            Object.assign(new Error(`DNS lookup returned no records for ${hostname}`), {
              code: "ENOTFOUND",
            }),
            "",
          );
          return;
        }

        callback(null, firstAddress.address, firstAddress.family);
      })
      .catch(() => {
        dns.lookup(hostname, options, callback);
      });
  };
}

function configureMongoDns() {
  const servers = getMongoDnsServers();
  if (servers.length === 0) return undefined;

  const serversKey = servers.join(",");
  if (configuredDnsServersKey !== serversKey) {
    mongoLookup = createMongoLookup(servers);
    configuredDnsServersKey = serversKey;
  }

  return mongoLookup;
}

function stripTrailingDot(hostname: string) {
  return hostname.endsWith(".") ? hostname.slice(0, -1) : hostname;
}

function getParentDomain(hostname: string) {
  return hostname.split(".").slice(1).join(".");
}

async function resolveSrvUriWithDoh(uri: string) {
  const parsedUri = new URL(uri);
  if (parsedUri.protocol !== "mongodb+srv:") return uri;

  const srvAnswers = await resolveWithDoh(`_mongodb._tcp.${parsedUri.hostname}`, "SRV");
  const parentDomain = getParentDomain(parsedUri.hostname);
  const hosts = srvAnswers.map((answer) => {
    const [, , port, rawTarget] = answer.data.split(/\s+/);
    const target = stripTrailingDot(rawTarget ?? "");

    if (!target || !target.endsWith(`.${parentDomain}`)) {
      throw new Error(`MongoDB SRV record returned an unexpected host: ${target}`);
    }

    return `${target}:${port}`;
  });

  if (hosts.length === 0) return uri;

  const auth = parsedUri.username
    ? `${parsedUri.username}${parsedUri.password ? `:${parsedUri.password}` : ""}@`
    : "";
  const searchParams = new URLSearchParams(parsedUri.searchParams);
  if (!searchParams.has("tls") && !searchParams.has("ssl")) searchParams.set("tls", "true");
  if (!searchParams.has("authSource")) searchParams.set("authSource", "admin");

  const path = parsedUri.pathname || "/";
  const query = searchParams.toString();
  return `mongodb://${auth}${hosts.join(",")}${path}${query ? `?${query}` : ""}`;
}

export function isDatabaseConnectionError(error: unknown) {
  if (!(error instanceof Error)) return false;

  const message = error.message.toLowerCase();
  return (
    error.name === "MongooseServerSelectionError" ||
    message.includes("querysrv") ||
    message.includes("server selection") ||
    message.includes("could not connect") ||
    message.includes("econnrefused") ||
    message.includes("etimeout") ||
    message.includes("enotfound") ||
    message.includes("mongodb atlas")
  );
}

async function connectWithRetry(
  connectionUri: string,
  lookup: LookupFunction | undefined,
  retriesLeft: number,
): Promise<typeof mongoose> {
  try {
    return await timed("db", "mongoose connect", () =>
      mongoose.connect(connectionUri, {
        bufferCommands: false,
        dbName: DATABASE_NAME,
        lookup,
        maxPoolSize: MAX_POOL_SIZE,
        minPoolSize: MIN_POOL_SIZE,
        serverSelectionTimeoutMS: CONNECTION_TIMEOUT_MS,
        connectTimeoutMS: CONNECTION_TIMEOUT_MS,
        socketTimeoutMS: SOCKET_TIMEOUT_MS,
      }),
    );
  } catch (error) {
    if (retriesLeft > 0 && isDatabaseConnectionError(error)) {
      console.warn(
        `MongoDB connection failed, retrying in ${CONNECT_RETRY_DELAY_MS}ms... (${retriesLeft} retries left)`,
      );
      await new Promise((resolve) => setTimeout(resolve, CONNECT_RETRY_DELAY_MS));
      return connectWithRetry(connectionUri, lookup, retriesLeft - 1);
    }
    throw error;
  }
}

export async function connectToDatabase() {
  if (cached.conn && cached.dbName === DATABASE_NAME) return cached.conn;

  const uri = process.env.MONGODB_URI ?? process.env.MONGO_URI;
  if (!uri) {
    throw new Error("Missing MONGODB_URI in .env.local");
  }

  if (cached.conn || cached.dbName !== DATABASE_NAME) {
    if (cached.conn) await cached.conn.disconnect();
    cached.conn = null;
    cached.promise = null;
    cached.dbName = null;
  }

  if (!cached.promise) {
    const lookup = configureMongoDns();
    const connectionUri = await timed("db", "mongodb resolve uri", () => resolveSrvUriWithDoh(uri)).catch((error) => {
      console.warn(
        "Unable to resolve MongoDB SRV records over HTTPS. Falling back to driver DNS.",
        error,
      );
      return uri;
    });

    cached.dbName = DATABASE_NAME;
    cached.promise = connectWithRetry(connectionUri, lookup, MAX_CONNECT_RETRIES);
  }

  try {
    cached.conn = await cached.promise;
  } catch (error) {
    cached.promise = null;
    cached.dbName = null;
    throw error;
  }

  return cached.conn;
}
