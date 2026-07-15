import type { CaseStage } from "@/lib/case-store";
import type { UrgencyLevel } from "@/components/forms/report/types";
import type { QueryStatus } from "@/lib/query-store";
import { stageLabels } from "@/lib/dashboard-data";

const stageStyles: Record<CaseStage, string> = {
  received: "bg-dusk-light/15 text-dusk-light",
  "in-review": "bg-dawn-gold/20 text-[#a3661f]",
  "in-progress": "bg-safe-teal/15 text-safe-teal-deep",
  resolved: "bg-ink/8 text-ink/50",
};

export function StageBadge({ stage }: { stage: CaseStage }) {
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${stageStyles[stage]}`}
    >
      <span className="h-1.5 w-1.5 rounded-full bg-current" />
      {stageLabels[stage]}
    </span>
  );
}

const urgencyStyles: Record<Exclude<UrgencyLevel, "">, { label: string; className: string }> = {
  immediate: { label: "Immediate danger", className: "bg-alert/12 text-alert" },
  ongoing: { label: "Ongoing", className: "bg-dawn-coral/15 text-dawn-coral" },
  past: { label: "Past incident", className: "bg-ink/8 text-ink/55" },
};

export function UrgencyBadge({ urgency }: { urgency: UrgencyLevel }) {
  if (!urgency) return null;
  const s = urgencyStyles[urgency];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${s.className}`}>
      {s.label}
    </span>
  );
}

const queryStatusStyles: Record<QueryStatus, { label: string; className: string }> = {
  new: { label: "New", className: "bg-dawn-gold/20 text-[#a3661f]" },
  "in-progress": { label: "In progress", className: "bg-safe-teal/15 text-safe-teal-deep" },
  resolved: { label: "Resolved", className: "bg-ink/8 text-ink/50" },
};

export function QueryStatusBadge({ status }: { status: QueryStatus }) {
  const s = queryStatusStyles[status];
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[11.5px] font-semibold ${s.className}`}>
      {s.label}
    </span>
  );
}

export function OfficerAvatar({
  initials,
  color,
  size = 32,
}: {
  initials: string;
  color: string;
  size?: number;
}) {
  return (
    <span
      className="inline-flex shrink-0 items-center justify-center rounded-full font-display font-semibold text-midnight-deep"
      style={{
        width: size,
        height: size,
        backgroundColor: color,
        fontSize: size * 0.38,
      }}
    >
      {initials}
    </span>
  );
}
