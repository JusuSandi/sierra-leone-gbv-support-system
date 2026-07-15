"use client";

import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { StoredCase } from "@/lib/case-store";
import { OfficerAvatar, StageBadge, UrgencyBadge } from "./Badges";

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

const incidentLabels: Record<string, string> = {
  physical: "Physical",
  sexual: "Sexual",
  emotional: "Emotional",
  economic: "Economic",
  "child-protection": "Child protection",
  other: "Other",
};

export function CasesTable({ cases }: { cases: StoredCase[] }) {
  if (cases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 py-14 text-center">
        <p className="text-[14px] font-medium text-ink/50">No cases yet.</p>
        <p className="mt-1 max-w-[280px] text-[12.5px] text-ink/35">
          Submitted reports will appear here as soon as someone files one.
        </p>
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full min-w-[720px] border-collapse text-left">
        <thead>
          <tr className="border-b border-ink/8 text-[11px] font-semibold uppercase tracking-wide text-ink/35">
            <th className="py-3 pr-4">Code</th>
            <th className="py-3 pr-4">Incident</th>
            <th className="py-3 pr-4">Urgency</th>
            <th className="py-3 pr-4">Status</th>
            <th className="py-3 pr-4">Officer</th>
            <th className="py-3 pr-4">Submitted</th>
            <th className="py-3 pr-2" />
          </tr>
        </thead>
        <tbody>
          {cases.map((caseItem) => {
            const officer = caseItem.assignedOfficer;
            const incidentSummary =
              caseItem.report.incidentTypes
                .slice(0, 2)
                .map((type) => incidentLabels[type] ?? type)
                .join(", ") || "Not listed";

            return (
              <tr key={caseItem.code} className="group border-b border-ink/6 last:border-0">
                <td className="py-3.5 pr-4">
                  <Link
                    href={`/dashboard/cases/${caseItem.code}`}
                    className="font-mono text-[13px] font-semibold tracking-[0.03em] text-midnight underline-offset-4 group-hover:underline"
                  >
                    {caseItem.code}
                  </Link>
                </td>
                <td className="py-3.5 pr-4 text-[13px] text-ink/65">
                  {incidentSummary}
                  {caseItem.report.incidentTypes.length > 2 && (
                    <span className="text-ink/35">
                      {" "}
                      +{caseItem.report.incidentTypes.length - 2}
                    </span>
                  )}
                </td>
                <td className="py-3.5 pr-4">
                  <UrgencyBadge urgency={caseItem.report.urgency} />
                </td>
                <td className="py-3.5 pr-4">
                  <StageBadge stage={caseItem.stage} />
                </td>
                <td className="py-3.5 pr-4">
                  {officer ? (
                    <div className="flex items-center gap-2">
                      <OfficerAvatar initials={officer.initials} color={officer.color} size={22} />
                      <span className="text-[12.5px] text-ink/60">{officer.name.split(" ")[0]}</span>
                    </div>
                  ) : (
                    <span className="text-[12.5px] text-ink/30">Unassigned</span>
                  )}
                </td>
                <td className="py-3.5 pr-4 text-[12.5px] text-ink/45">
                  {timeAgo(caseItem.submittedAt)}
                </td>
                <td className="py-3.5 pr-2 text-right">
                  <Link
                    href={`/dashboard/cases/${caseItem.code}`}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-full text-ink/30 transition-colors group-hover:bg-mist group-hover:text-midnight"
                    aria-label={`Open case ${caseItem.code}`}
                  >
                    <ChevronRight size={15} />
                  </Link>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
