import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import User from "@/models/User";

const DEFAULT_ADMIN_NAME = process.env.DEFAULT_ADMIN_NAME?.trim() || "System Super Admin";
const DEFAULT_ADMIN_EMAIL = process.env.DEFAULT_ADMIN_EMAIL?.trim();
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD;

let seedPromise: Promise<void> | null = null;

async function seedDefaultAdmin() {
  await connectToDatabase();

  if (!DEFAULT_ADMIN_EMAIL || !DEFAULT_ADMIN_PASSWORD) {
    throw new Error("Missing DEFAULT_ADMIN_EMAIL or DEFAULT_ADMIN_PASSWORD in .env.local.");
  }

  const email = normalizeEmail(DEFAULT_ADMIN_EMAIL);
  const existing = await User.findOne({ email }).select("+passwordHash");

  if (!existing) {
    await User.create({
      name: DEFAULT_ADMIN_NAME,
      email,
      passwordHash: await hashPassword(DEFAULT_ADMIN_PASSWORD),
      role: "superadmin",
      status: "active",
      region: "Central Administration",
      initials: getInitials(DEFAULT_ADMIN_NAME),
      color: colorForIdentity(email),
    });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (existing.name !== DEFAULT_ADMIN_NAME) updates.name = DEFAULT_ADMIN_NAME;
  if (existing.role !== "superadmin") updates.role = "superadmin";
  if (existing.status !== "active") updates.status = "active";
  if (!existing.region) updates.region = "Central Administration";
  if (!existing.initials) updates.initials = getInitials(DEFAULT_ADMIN_NAME);
  if (!existing.color) updates.color = colorForIdentity(email);
  if (!(await verifyPassword(DEFAULT_ADMIN_PASSWORD, existing.passwordHash))) {
    updates.passwordHash = await hashPassword(DEFAULT_ADMIN_PASSWORD);
  }

  if (Object.keys(updates).length > 0) {
    await User.updateOne({ _id: existing._id }, updates);
  }
}

export function ensureDefaultAdmin() {
  seedPromise ??= seedDefaultAdmin().catch((error) => {
    seedPromise = null;
    throw error;
  });
  return seedPromise;
}
