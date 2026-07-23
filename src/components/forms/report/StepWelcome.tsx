"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Clock, EyeOff, PhoneCall } from "lucide-react";

const reassurances = [
  {
    icon: EyeOff,
    title: "No name, no account",
    body: "We never ask who you are. There is nothing in this form that identifies you unless you choose to write it yourself.",
  },
  {
    icon: Clock,
    title: "About 8 to 10 minutes",
    body: "You can pause between steps. Nothing is saved to this device, so try to finish in one sitting if you can.",
  },
  {
    icon: ShieldCheck,
    title: "Reviewed by a case officer",
    body: "A trained officer reads every report, usually within 48 hours, and only connects you to services you ask for.",
  },
];

export function StepWelcome({ onStart }: { onStart: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
    >
      <div className="mb-10 rounded-2xl border border-alert/25 bg-alert/[0.06] p-6">
        <p className="flex items-start gap-3 text-[14px] leading-relaxed text-ink/75">
          <PhoneCall
            size={18}
            className="mt-0.5 shrink-0 text-alert"
            strokeWidth={2}
          />
          <span>
            If you are in immediate danger right now, please call the police
            emergency line on{" "}
            <a
              href="tel:117"
              className="font-semibold text-alert underline underline-offset-2"
            >
              117
            </a>{" "}
            instead of filling out this form. This report is reviewed by a case
            officer, it is not monitored live.
          </span>
        </p>
      </div>

      <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
        Before you begin
      </p>
      <h1 className="text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[38px]">
        Tell us what happened, in your own words and time.
      </h1>
      <p className="mt-5 max-w-140 text-[15px] leading-relaxed text-ink/60">
        Everything here is optional beyond what is marked required. Share as
        much or as little as feels safe. There is no wrong way to answer, and
        you can stop at any step.
      </p>

      <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-3">
        {reassurances.map((r, i) => (
          <motion.div
            key={r.title}
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 + i * 0.08 }}
            className="rounded-2xl border border-ink/8 bg-white p-6"
          >
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-safe-teal/10">
              <r.icon
                size={17}
                className="text-safe-teal-deep"
                strokeWidth={1.8}
              />
            </div>
            <h3 className="mt-4 font-display text-[15.5px] font-semibold text-midnight">
              {r.title}
            </h3>
            <p className="mt-2 text-[13px] leading-relaxed text-ink/55">
              {r.body}
            </p>
          </motion.div>
        ))}
      </div>

      <motion.button
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.4 }}
        type="button"
        onClick={onStart}
        className="mt-10 inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-8 py-4 text-[15px] font-semibold text-mist shadow-[0_4px_24px_rgba(18,22,58,0.18)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
      >
        I am ready to begin
      </motion.button>
    </motion.div>
  );
}
