"use client";

import { motion } from "framer-motion";

const ease = [0.16, 1, 0.3, 1] as const;

export function AboutHero() {
  return (
    <section className="relative overflow-hidden bg-horizon pt-[76px]">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] overflow-hidden">
        <svg
          viewBox="0 0 1440 300"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-full"
        >
          <path
            d="M0,230 C200,170 380,210 540,175 C700,140 860,200 1020,165 C1180,135 1300,190 1440,155 L1440,300 L0,300 Z"
            fill="#0B0E28"
            opacity="0.9"
          />
        </svg>
      </div>

      <div className="container-page relative py-20 lg:py-28">
        <motion.p
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease }}
          className="eyebrow mb-6"
        >
          About Safe Path
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.08 }}
          className="text-balance max-w-[760px] font-display text-[38px] font-semibold leading-[1.12] text-mist sm:text-[50px]"
        >
          Built because{" "}
          <span className="italic font-medium text-dawn-gold">
            19% is not enough.
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.16 }}
          className="mt-6 max-w-[600px] text-[16.5px] leading-relaxed text-mist/70"
        >
          In Sierra Leone, 47% of women report experiencing physical or sexual
          violence yet only 19% ever file a formal report. Fear, stigma, and
          inaccessible channels stand between survivors and support. Safe Path
          exists to close that gap with one free, anonymous, coordinated system.
        </motion.p>
      </div>
      <div className="horizon-rule" />
    </section>
  );
}
