"use client";

import { motion } from "framer-motion";
import { OptionCard } from "./OptionCard";
import {
  incidentTypeOptions,
  timeframeOptions,
  type ReportFormData,
} from "./types";

const LOCATION_MAX_LENGTH = 120;
const NARRATIVE_MAX_LENGTH = 2500;

export function StepIncident({
  data,
  update,
}: {
  data: ReportFormData;
  update: (patch: Partial<ReportFormData>) => void;
}) {
  const toggleType = (value: string) => {
    const set = new Set(data.incidentTypes);
    if (set.has(value)) {
      set.delete(value);
    } else {
      set.add(value);
    }
    update({ incidentTypes: Array.from(set) });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <p className="eyebrow mb-4 text-dusk">Step one</p>
      <h2 className="font-display text-[26px] font-semibold leading-tight text-midnight sm:text-[30px]">
        What kind of concern is this.
      </h2>
      <p className="mt-3 max-w-140 text-[14px] leading-relaxed text-ink/55">
        Choose everything that applies, more than one is fine.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {incidentTypeOptions.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            hint={opt.hint}
            multi
            selected={data.incidentTypes.includes(opt.value)}
            onClick={() => toggleType(opt.value)}
          />
        ))}
      </div>

      <div className="mt-12">
        <h3 className="font-display text-[16px] font-semibold text-midnight">
          When did this happen.
        </h3>
        <div className="mt-5 flex flex-wrap gap-3">
          {timeframeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update({ timeframe: opt.value })}
              className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
                data.timeframe === opt.value
                  ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                  : "border-ink/12 bg-white text-ink/65 hover:border-ink/25"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <label
          htmlFor="location"
          className="font-display text-[16px] font-semibold text-midnight"
        >
          Where did this happen.
        </label>
        <p className="mt-1.5 text-[13px] text-ink/50">
          A district or area is enough, an exact address is never required.
        </p>
        <input
          id="location"
          type="text"
          value={data.location}
          onChange={(e) => update({ location: e.target.value })}
          maxLength={LOCATION_MAX_LENGTH}
          placeholder="For example, Bo, Western Area Urban"
          className="mt-4 w-full max-w-[420px] rounded-xl border border-ink/12 bg-white px-4 py-3.5 text-[14.5px] text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
        />
      </div>

      <div className="mt-12">
        <label
          htmlFor="narrative"
          className="font-display text-[16px] font-semibold text-midnight"
        >
          Tell us more, if you want to. Optional.
        </label>
        <p className="mt-1.5 max-w-[540px] text-[13px] leading-relaxed text-ink/50">
          You do not need to include graphic detail, just whatever feels safe
          and useful for a case officer to know. You can leave this blank if
          detail does not feel safe right now.
        </p>
        <textarea
          id="narrative"
          rows={6}
          value={data.narrative}
          onChange={(e) => update({ narrative: e.target.value })}
          maxLength={NARRATIVE_MAX_LENGTH}
          placeholder="In your own words, at your own pace..."
          className="mt-4 w-full rounded-2xl border border-ink/12 bg-white px-5 py-4 text-[14.5px] leading-relaxed text-midnight placeholder:text-ink/30 focus:border-dawn-gold focus:outline-none"
        />
        <p className="mt-2 text-right text-[12px] text-ink/35">
          {data.narrative.length}/{NARRATIVE_MAX_LENGTH} characters, nothing is required here
        </p>
      </div>
    </motion.div>
  );
}
