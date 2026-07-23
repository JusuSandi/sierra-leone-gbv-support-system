import { apiRequest } from "@/lib/api-client";
import type {
  CaseAppointment,
  CaseAppointmentStatus,
  CaseMessage,
  CaseSupport,
  SurvivorAction,
  SurvivorActionStatus,
  SurvivorActionType,
} from "@/types";

export type {
  CaseAppointment,
  CaseAppointmentStatus,
  CaseMessage,
  CaseSupport,
  SurvivorAction,
  SurvivorActionStatus,
  SurvivorActionType,
};

export async function listCaseSupport(code: string): Promise<CaseSupport> {
  try {
    const data = await apiRequest<{ support: CaseSupport }>(
      `/api/reports/${encodeURIComponent(code)}/support`,
    );
    return data.support;
  } catch {
    return { messages: [], appointments: [], actions: [] };
  }
}

export async function sendCaseMessage(code: string, body: string): Promise<CaseMessage> {
  const data = await apiRequest<{ message: CaseMessage }>(
    `/api/reports/${encodeURIComponent(code)}/support`,
    {
      method: "POST",
      body: { kind: "message", body },
    },
  );
  return data.message;
}

export async function scheduleCaseAppointment(
  code: string,
  input: {
    serviceName: string;
    scheduledFor: string;
    location: string;
    notes?: string;
  },
): Promise<CaseAppointment> {
  const data = await apiRequest<{ appointment: CaseAppointment }>(
    `/api/reports/${encodeURIComponent(code)}/support`,
    {
      method: "POST",
      body: { kind: "appointment", ...input },
    },
  );
  return data.appointment;
}

export async function submitSurvivorAction(
  code: string,
  type: SurvivorActionType,
  body: string,
): Promise<SurvivorAction> {
  const data = await apiRequest<{ action: SurvivorAction }>(
    `/api/reports/${encodeURIComponent(code)}/support`,
    {
      method: "POST",
      body: { kind: "survivor-action", type, body },
    },
  );
  return data.action;
}

export async function updateCaseAppointmentStatus(
  code: string,
  appointmentId: string,
  status: CaseAppointmentStatus,
): Promise<CaseAppointment> {
  const data = await apiRequest<{ appointment: CaseAppointment }>(
    `/api/reports/${encodeURIComponent(code)}/support`,
    {
      method: "PATCH",
      body: { kind: "appointment", appointmentId, status },
    },
  );
  return data.appointment;
}

export async function updateSurvivorActionStatus(
  code: string,
  actionId: string,
  status: SurvivorActionStatus,
): Promise<SurvivorAction> {
  const data = await apiRequest<{ action: SurvivorAction }>(
    `/api/reports/${encodeURIComponent(code)}/support`,
    {
      method: "PATCH",
      body: { kind: "survivor-action", actionId, status },
    },
  );
  return data.action;
}