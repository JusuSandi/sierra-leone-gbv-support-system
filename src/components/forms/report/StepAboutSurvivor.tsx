"use client";

import { motion } from "framer-motion";
import {
  ageRangeOptions,
  genderOptions,
  relationshipOptions,
  type ReportFormData,
} from "./types";

const reportingForOptions = [
  { value: "myself", label: "This happened to me" },
  { value: "someone-else", label: "I am reporting for someone else" },
];

export function StepAboutSurvivor({
  data,
  update,
}: {
  data: ReportFormData;
  update: (patch: Partial<ReportFormData>) => void;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <p className="eyebrow mb-4 text-dusk">Step two</p>
      <h2 className="font-display text-[26px] font-semibold leading-tight text-midnight sm:text-[30px]">
        A little about who this concerns.
      </h2>
      <p className="mt-3 max-w-[560px] text-[14px] leading-relaxed text-ink/55">
        This helps a case officer offer the right kind of support. Every field
        is optional.
      </p>

      <div className="mt-8 flex flex-wrap gap-3">
        {reportingForOptions.map((opt) => (
          <button
            key={opt.value}
            type="button"
            onClick={() =>
              update({
                reportingFor: opt.value as ReportFormData["reportingFor"],
              })
            }
            className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
              data.reportingFor === opt.value
                ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                : "border-ink/12 bg-white text-ink/65 hover:border-ink/25"
            }`}
          >
            {opt.label}
          </button>
        ))}
      </div>

      <div className="mt-12">
        <h3 className="font-display text-[16px] font-semibold text-midnight">
          Age range of the survivor.
        </h3>
        <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-3">
          {ageRangeOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update({ ageRange: opt.value })}
              className={`rounded-xl border px-4 py-3 text-[13.5px] font-medium transition-colors duration-200 ${
                data.ageRange === opt.value
                  ? "border-dawn-gold bg-dawn-gold/10 text-midnight"
                  : "border-ink/12 bg-white text-ink/65 hover:border-ink/25"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="mt-12">
        <h3 className="font-display text-[16px] font-semibold text-midnight">
          Gender.
        </h3>
        <div className="mt-5 flex flex-wrap gap-3">
          {genderOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update({ genderOfSurvivor: opt.value })}
              className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
                data.genderOfSurvivor === opt.value
                  ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                  : "border-ink/12 bg-white text-ink/65 hover:border-ink/25"
              }`}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      {data.reportingFor === "someone-else" && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          transition={{ duration: 0.35 }}
          className="mt-12 overflow-hidden"
        >
          <h3 className="font-display text-[16px] font-semibold text-midnight">
            Your relationship to them.
          </h3>
          <div className="mt-5 flex flex-wrap gap-3">
            {relationshipOptions.map((opt) => (
              <button
                key={opt.value}
                type="button"
                onClick={() => update({ relationshipToConcern: opt.value })}
                className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
                  data.relationshipToConcern === opt.value
                    ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                    : "border-ink/12 bg-white text-ink/65 hover:border-ink/25"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </motion.div>
      )}
    </motion.div>
  );
}
