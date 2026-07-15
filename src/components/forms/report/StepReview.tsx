"use client";

import { motion } from "framer-motion";
import { Check, Loader2 } from "lucide-react";
import {
  ageRangeOptions,
  genderOptions,
  incidentTypeOptions,
  relationshipOptions,
  supportOptions,
  timeframeOptions,
  urgencyOptions,
  type ReportFormData,
} from "./types";

function label(list: { value: string; label: string }[], value: string) {
  return list.find((o) => o.value === value)?.label;
}

function SummaryRow({ term, value }: { term: string; value?: string | null }) {
  if (!value) return null;
  return (
    <div className="flex flex-col gap-1 py-3.5 sm:flex-row sm:gap-8">
      <span className="w-full shrink-0 text-[12.5px] font-medium uppercase tracking-wide text-ink/40 sm:w-[180px]">
        {term}
      </span>
      <span className="text-[14px] leading-relaxed text-ink/80">{value}</span>
    </div>
  );
}

export function StepReview({
  data,
  update,
  onSubmit,
  submitting,
}: {
  data: ReportFormData;
  update: (patch: Partial<ReportFormData>) => void;
  onSubmit: () => void;
  submitting: boolean;
}) {
  const incidentLabels = data.incidentTypes
    .map((v) => incidentTypeOptions.find((o) => o.value === v)?.label)
    .filter(Boolean)
    .join(", ");

  const supportLabels = data.supportNeeded
    .map((v) => supportOptions.find((o) => o.value === v)?.label)
    .filter(Boolean)
    .join(", ");

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <p className="eyebrow mb-4 text-dusk">Step four</p>
      <h2 className="font-display text-[26px] font-semibold leading-tight text-midnight sm:text-[30px]">
        Review before you send this.
      </h2>
      <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-ink/55">
        Nothing here identifies you. Check it over, and go back to any step to
        change something.
      </p>

      <div className="mt-8 divide-y divide-ink/8 rounded-2xl border border-ink/10 bg-white px-6">
        <SummaryRow term="Concerns" value={incidentLabels || "Not specified"} />
        <SummaryRow
          term="Timeframe"
          value={label(timeframeOptions, data.timeframe)}
        />
        <SummaryRow term="Location" value={data.location} />
        <SummaryRow
          term="Age range"
          value={label(ageRangeOptions, data.ageRange)}
        />
        <SummaryRow
          term="Gender"
          value={label(genderOptions, data.genderOfSurvivor)}
        />
        {data.reportingFor === "someone-else" && (
          <SummaryRow
            term="Relationship"
            value={label(relationshipOptions, data.relationshipToConcern)}
          />
        )}
        <SummaryRow
          term="Support requested"
          value={supportLabels || "None selected"}
        />
        <SummaryRow
          term="Urgency"
          value={urgencyOptions.find((o) => o.value === data.urgency)?.label}
        />
      </div>

      {data.narrative && (
        <div className="mt-6 rounded-2xl border border-ink/10 bg-white p-6">
          <p className="text-[12.5px] font-medium uppercase tracking-wide text-ink/40">
            What you shared
          </p>
          <p className="mt-3 text-[14px] leading-relaxed text-ink/75">
            {data.narrative}
          </p>
        </div>
      )}

      <button
        type="button"
        onClick={() => update({ consent: !data.consent })}
        className="mt-8 flex w-full items-start gap-4 rounded-2xl border border-ink/10 bg-mist p-5 text-left"
      >
        <span
          className={`mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-md border-2 transition-colors duration-200 ${
            data.consent
              ? "border-dawn-gold bg-dawn-gold"
              : "border-ink/25 bg-white"
          }`}
        >
          {data.consent && (
            <Check size={12} strokeWidth={3} className="text-midnight-deep" />
          )}
        </span>
        <span className="text-[13.5px] leading-relaxed text-ink/70">
          I understand this report is anonymous, that a case officer will review
          it within about 48 hours, and that I will receive a private tracking
          code that only I hold.
        </span>
      </button>

      <button
        type="button"
        disabled={!data.consent || submitting}
        onClick={onSubmit}
        className="mt-8 inline-flex w-full items-center justify-center gap-2 rounded-full bg-dawn-gold px-7 py-4 text-[15px] font-semibold text-midnight-deep shadow-[0_4px_24px_rgba(245,167,88,0.4)] transition-transform hover:scale-[1.01] active:scale-[0.98] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 sm:w-auto"
      >
        {submitting ? (
          <>
            <Loader2 size={17} className="animate-spin" />
            Submitting securely
          </>
        ) : (
          "Submit my report"
        )}
      </button>
    </motion.div>
  );
}
