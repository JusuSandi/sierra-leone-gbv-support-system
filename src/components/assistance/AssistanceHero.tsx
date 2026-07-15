"use client";

import { motion } from "framer-motion";
import { PhoneCall } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

export function AssistanceHero() {
  return (
    <section className="relative overflow-hidden bg-horizon pt-[76px]">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] overflow-hidden">
        <svg viewBox="0 0 1440 300" preserveAspectRatio="none" className="absolute bottom-0 h-full w-full">
          <path
            d="M0,225 C210,165 380,205 545,170 C710,135 865,195 1025,160 C1185,130 1305,185 1440,150 L1440,300 L0,300 Z"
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
          Assistance
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.08 }}
          className="text-balance max-w-[700px] font-display text-[38px] font-semibold leading-[1.12] text-mist sm:text-[50px]"
        >
          Help nearby, reachable{" "}
          <span className="italic font-medium text-dawn-gold">right now.</span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.16 }}
          className="mt-6 max-w-[600px] text-[16.5px] leading-relaxed text-mist/70"
        >
          Hotlines, shelters, and counseling you can reach without filing a report first.
          Everything below is free, and none of it requires you to give your name.
        </motion.p>

        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.24 }}
          className="mt-9 inline-flex items-center gap-3 rounded-full border border-alert/30 bg-alert/[0.1] py-3 pl-3 pr-6"
        >
          <span className="flex h-9 w-9 items-center justify-center rounded-full bg-alert/20">
            <PhoneCall size={15} className="text-alert" strokeWidth={2} />
          </span>
          <span className="text-[14px] text-mist/85">
            In immediate danger, call{" "}
            <a href="tel:117" className="font-semibold text-mist underline underline-offset-2">
              117
            </a>{" "}
            now, it is free and available any time.
          </span>
        </motion.div>
      </div>
      <div className="horizon-rule" />
    </section>
  );
}
