import { connectToDatabase } from "@/lib/mongodb";
import { hashPassword, verifyPassword } from "@/lib/auth";
import { colorForIdentity, getInitials, normalizeEmail } from "@/lib/identity";
import User from "@/models/User";

const DEFAULT_ADMIN = {
  name: "Jusu Sandi",
  email: "jusu.sandi@gmail.com",
  password: "jususandi",
};

let seedPromise: Promise<void> | null = null;

async function seedDefaultAdmin() {
  await connectToDatabase();

  const email = normalizeEmail(DEFAULT_ADMIN.email);
  const existing = await User.findOne({ email }).select("+passwordHash");

  if (!existing) {
    await User.create({
      name: DEFAULT_ADMIN.name,
      email,
      passwordHash: await hashPassword(DEFAULT_ADMIN.password),
      role: "superadmin",
      status: "active",
      region: "Central Administration",
      initials: getInitials(DEFAULT_ADMIN.name),
      color: colorForIdentity(email),
    });
    return;
  }

  const updates: Record<string, unknown> = {};
  if (existing.name !== DEFAULT_ADMIN.name) updates.name = DEFAULT_ADMIN.name;
  if (existing.role !== "superadmin") updates.role = "superadmin";
  if (existing.status !== "active") updates.status = "active";
  if (!existing.region) updates.region = "Central Administration";
  if (!existing.initials) updates.initials = getInitials(DEFAULT_ADMIN.name);
  if (!existing.color) updates.color = colorForIdentity(email);
  if (!(await verifyPassword(DEFAULT_ADMIN.password, existing.passwordHash))) {
    updates.passwordHash = await hashPassword(DEFAULT_ADMIN.password);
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
