"use client";

import { motion, AnimatePresence } from "framer-motion";
import { PhoneCall } from "lucide-react";
import { OptionCard } from "./OptionCard";
import { supportOptions, urgencyOptions, type ReportFormData } from "./types";

export function StepSupport({
  data,
  update,
}: {
  data: ReportFormData;
  update: (patch: Partial<ReportFormData>) => void;
}) {
  const toggleSupport = (value: string) => {
    if (value === "none") {
      update({ supportNeeded: data.supportNeeded.includes("none") ? [] : ["none"] });
      return;
    }

    const set = new Set(data.supportNeeded);
    set.delete("none");
    if (set.has(value)) {
      set.delete(value);
    } else {
      set.add(value);
    }
    update({ supportNeeded: Array.from(set) });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.45 }}
    >
      <p className="eyebrow mb-4 text-dusk">Step three</p>
      <h2 className="font-display text-[26px] font-semibold leading-tight text-midnight sm:text-[30px]">
        What kind of support would help.
      </h2>
      <p className="mt-3 max-w-140 text-[14px] leading-relaxed text-ink/55">
        Nothing is arranged automatically. A case officer only reaches out about
        the services you select here.
      </p>

      <div className="mt-8 grid grid-cols-1 gap-3.5 sm:grid-cols-2">
        {supportOptions.map((opt) => (
          <OptionCard
            key={opt.value}
            label={opt.label}
            multi
            selected={data.supportNeeded.includes(opt.value)}
            onClick={() => toggleSupport(opt.value)}
          />
        ))}
      </div>

      <div className="mt-12">
        <h3 className="font-display text-[16px] font-semibold text-midnight">
          How urgent does this feel right now.
        </h3>
        <div className="mt-5 space-y-3">
          {urgencyOptions.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => update({ urgency: opt.value })}
              className={`block w-full rounded-2xl border p-5 text-left transition-colors duration-200 ${
                data.urgency === opt.value
                  ? "border-dawn-gold/50 bg-dawn-gold/8"
                  : "border-ink/10 bg-white hover:border-ink/20"
              }`}
            >
              <span className="block text-[14.5px] font-semibold text-midnight">
                {opt.label}
              </span>
              <span className="mt-1 block text-[13px] leading-relaxed text-ink/50">
                {opt.body}
              </span>
            </button>
          ))}
        </div>

        <AnimatePresence>
          {data.urgency === "immediate" && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              exit={{ opacity: 0, height: 0 }}
              transition={{ duration: 0.3 }}
              className="mt-5 overflow-hidden rounded-2xl border border-alert/30 bg-alert/[0.08] p-5"
            >
              <p className="flex items-start gap-3 text-[14px] leading-relaxed text-ink/75">
                <PhoneCall
                  size={18}
                  className="mt-0.5 shrink-0 text-alert"
                  strokeWidth={2}
                />
                <span>
                  Please call the police emergency line{" "}
                  <a
                    href="tel:117"
                    className="font-semibold text-alert underline underline-offset-2"
                  >
                    117
                  </a>{" "}
                  now for immediate help. You can still finish this report
                  afterward, it will wait for you.
                </span>
              </p>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}
