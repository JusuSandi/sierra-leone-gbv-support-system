import type { ReportFormData } from "@/components/forms/report/types";
import { apiRequest } from "@/lib/api-client";
import type { CaseStage, CaseTrackingResult, StoredCase } from "@/types";

export type { CaseStage, StoredCase };

function isNotFound(error: unknown) {
  return error instanceof Error && "status" in error && error.status === 404;
}

function isAccessDenied(error: unknown) {
  return error instanceof Error && "status" in error && error.status === 403;
}

export async function saveCase(report: ReportFormData): Promise<StoredCase> {
  const data = await apiRequest<{ case: StoredCase }>("/api/reports", {
    method: "POST",
    body: { report },
  });
  return data.case;
}

export async function findCase(code: string): Promise<StoredCase | null> {
  try {
    const data = await apiRequest<{ case: StoredCase }>(`/api/reports/${encodeURIComponent(code)}`);
    return data.case;
  } catch (error) {
    if (isNotFound(error) || isAccessDenied(error)) return null;
    // For any other error (network, 500, etc.), still return null so the
    // caller can show a friendly empty state instead of crashing.
    console.warn(`findCase(${code}) failed:`, error);
    return null;
  }
}

export async function trackCase(code: string): Promise<CaseTrackingResult | null> {
  try {
    const data = await apiRequest<{ case: CaseTrackingResult }>(
      `/api/reports/${encodeURIComponent(code)}/track`,
    );
    return data.case;
  } catch (error) {
    if (isNotFound(error)) return null;
    throw error;
  }
}

export async function listCases(): Promise<StoredCase[]> {
  const data = await apiRequest<{ cases: StoredCase[] }>("/api/reports");
  return data.cases;
}

export async function updateCaseStage(code: string, stage: CaseStage): Promise<StoredCase> {
  const data = await apiRequest<{ case: StoredCase }>(`/api/reports/${encodeURIComponent(code)}`, {
    method: "PATCH",
    body: { stage },
  });
  return data.case;
}

export async function assignOfficer(code: string, officerId: string | null): Promise<StoredCase> {
  const data = await apiRequest<{ case: StoredCase }>(`/api/reports/${encodeURIComponent(code)}`, {
    method: "PATCH",
    body: { assignedOfficerId: officerId },
  });
  return data.case;
}

export async function addCaseNote(code: string, body: string): Promise<StoredCase> {
  const data = await apiRequest<{ case: StoredCase }>(`/api/reports/${encodeURIComponent(code)}`, {
    method: "PATCH",
    body: { note: body },
  });
  return data.case;
}