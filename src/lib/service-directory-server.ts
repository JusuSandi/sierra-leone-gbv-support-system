import { assistanceEntries } from "@/components/assistance/data";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeService } from "@/lib/serializers";
import Service from "@/models/Service";
import type { SupportService } from "@/types";

export function fallbackServices(): SupportService[] {
  return assistanceEntries.map((entry) => ({ ...entry }));
}

export async function ensureDefaultServices() {
  await connectToDatabase();

  const existingCount = await Service.estimatedDocumentCount();
  if (existingCount > 0) return;

  await Service.insertMany(
    assistanceEntries.map((entry) => ({
      seedId: entry.id,
      name: entry.name,
      category: entry.category,
      region: entry.region,
      latitude: entry.latitude,
      longitude: entry.longitude,
      description: entry.description,
      hours: entry.hours,
      contact: entry.contact,
      walkInAllowed: entry.walkInAllowed,
      status: "active",
    })),
    { ordered: false },
  );
}

export async function getActiveServices() {
  await ensureDefaultServices();

  const services = await Service.find({ status: "active" })
    .sort({ category: 1, region: 1, name: 1 })
    .lean();

  return services.map(serializeService);
}
