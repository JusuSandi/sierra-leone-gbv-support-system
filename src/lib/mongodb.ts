import mongoose from "mongoose";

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
    cached.dbName = DATABASE_NAME;
    cached.promise = mongoose.connect(uri, {
      bufferCommands: false,
      dbName: DATABASE_NAME,
      serverSelectionTimeoutMS: 8000,
    });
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
