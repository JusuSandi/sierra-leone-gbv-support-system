import { apiRequest } from "@/lib/api-client";
import type { Officer, SessionUser, UserRole } from "@/types";

export type OfficerRole = UserRole;
export type { Officer, SessionUser };

export const roleLabels: Record<OfficerRole, string> = {
  superadmin: "Super Admin",
  admin: "Central Admin",
  "case-manager": "Case Manager",
};

export async function getCurrentUser(): Promise<SessionUser | null> {
  try {
    const data = await apiRequest<{ user: SessionUser }>("/api/auth");
    return data.user;
  } catch {
    return null;
  }
}

export async function listOfficers(): Promise<Officer[]> {
  const data = await apiRequest<{ users: Officer[] }>("/api/users");
  return data.users;
}

export async function createOfficer(input: {
  name: string;
  email: string;
  password: string;
  region?: string;
}): Promise<Officer> {
  const data = await apiRequest<{ user: Officer }>("/api/users", {
    method: "POST",
    body: input,
  });
  return data.user;
}

export async function updateOfficer(
  officerId: string,
  input: {
    name: string;
    email: string;
    region?: string;
    role: OfficerRole;
    password?: string;
  },
): Promise<Officer> {
  const data = await apiRequest<{ user: Officer }>(`/api/users/${encodeURIComponent(officerId)}`, {
    method: "PATCH",
    body: input,
  });
  return data.user;
}

export async function deleteOfficer(officerId: string): Promise<Officer> {
  const data = await apiRequest<{ user: Officer }>(`/api/users/${encodeURIComponent(officerId)}`, {
    method: "DELETE",
  });
  return data.user;
}

export async function logoutOfficer() {
  await apiRequest<{ ok: boolean }>("/api/auth", { method: "DELETE" });
}
