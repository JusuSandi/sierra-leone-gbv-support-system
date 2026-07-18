import { apiRequest } from "@/lib/api-client";
import type { ServiceCategory, SupportService } from "@/types";

export type { ServiceCategory, SupportService };

export type ServiceInput = {
  name: string;
  category: ServiceCategory;
  region: string;
  latitude: number;
  longitude: number;
  description: string;
  hours: string;
  contact: string;
  walkInAllowed: boolean;
};

export async function listServices(): Promise<SupportService[]> {
  const data = await apiRequest<{ services: SupportService[] }>("/api/services");
  return data.services;
}

export async function updateService(serviceId: string, input: ServiceInput): Promise<SupportService> {
  const data = await apiRequest<{ service: SupportService }>(`/api/services/${encodeURIComponent(serviceId)}`, {
    method: "PATCH",
    body: input,
  });
  return data.service;
}

export async function deleteService(serviceId: string): Promise<SupportService> {
  const data = await apiRequest<{ service: SupportService }>(`/api/services/${encodeURIComponent(serviceId)}`, {
    method: "DELETE",
  });
  return data.service;
}
