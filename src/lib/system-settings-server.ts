import SystemSettings from "@/models/SystemSettings";

export const DEFAULT_SYSTEM_SETTINGS = {
  key: "global",
  organizationName: "Safe Path Sierra Leone",
  defaultRegion: "National",
  emergencyContactEmail: "",
  emergencyHotline: "117",
  caseSlaHours: 24,
  retentionYears: 7,
  allowCaseManagerAssignments: true,
  requireResolutionNotes: true,
  notifyAdminsOnUrgentCases: true,
  showServiceDirectory: true,
  maintenanceMode: false,
};

export async function getOrCreateSystemSettings() {
  const settings = await SystemSettings.findOneAndUpdate(
    { key: "global" },
    { $setOnInsert: DEFAULT_SYSTEM_SETTINGS },
    { returnDocument: "after", upsert: true, runValidators: true },
  );

  const updates: Partial<typeof DEFAULT_SYSTEM_SETTINGS> = {};
  if (settings.organizationName === "Safe Path") {
    updates.organizationName = DEFAULT_SYSTEM_SETTINGS.organizationName;
  }
  if (!settings.emergencyHotline) {
    updates.emergencyHotline = DEFAULT_SYSTEM_SETTINGS.emergencyHotline;
  }

  if (Object.keys(updates).length > 0) {
    settings.set(updates);
    await settings.save();
  }

  return settings;
}
