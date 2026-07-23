import { apiRequest } from "@/lib/api-client";
import type { CaseReferral, ReferralStatus } from "@/types";

export type { CaseReferral, ReferralStatus };

export async function listCaseReferrals(reportId?: string): Promise<CaseReferral[]> {
  const url = reportId ? `/api/referrals?reportId=${encodeURIComponent(reportId)}` : "/api/referrals";
  try {
    const data = await apiRequest<{ referrals: CaseReferral[] }>(url);
    return data.referrals;
  } catch {
    return [];
  }
}

export async function createReferral(input: {
  reportId: string;
  serviceName: string;
  category: string;
  notes?: string;
}): Promise<CaseReferral> {
  const data = await apiRequest<{ referral: CaseReferral }>("/api/referrals", {
    method: "POST",
    body: input,
  });
  return data.referral;
}

export async function updateReferralStatus(
  referralId: string,
  status: ReferralStatus,
): Promise<CaseReferral> {
  const data = await apiRequest<{ referral: CaseReferral }>(
    `/api/referrals/${encodeURIComponent(referralId)}`,
    {
      method: "PATCH",
      body: { status },
    },
  );
  return data.referral;
}