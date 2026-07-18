import { apiRequest } from "@/lib/api-client";
import type { SystemSettings } from "@/types";

export type SystemSettingsInput = Omit<SystemSettings, "id" | "updatedAt">;

export async function getSystemSettings(): Promise<SystemSettings> {
  const data = await apiRequest<{ settings: SystemSettings }>("/api/settings");
  return data.settings;
}

export async function updateSystemSettings(input: SystemSettingsInput): Promise<SystemSettings> {
  const data = await apiRequest<{ settings: SystemSettings }>("/api/settings", {
    method: "PATCH",
    body: input,
  });
  return data.settings;
}
