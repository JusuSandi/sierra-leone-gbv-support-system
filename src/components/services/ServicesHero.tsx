"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

export function ServicesHero() {
  return (
    <section className="relative overflow-hidden bg-horizon">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[55%] overflow-hidden">
        <svg
          viewBox="0 0 1440 300"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-full"
        >
          <path
            d="M0,230 C200,175 380,215 540,180 C700,145 860,205 1020,170 C1180,140 1300,195 1440,160 L1440,300 L0,300 Z"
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
          className="mb-6 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]"
        >
          Services
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.08 }}
          className="text-balance max-w-[720px] font-display text-[38px] font-semibold leading-[1.1] text-mist sm:text-[50px]"
        >
          One report, coordinated across{" "}
          <span className="italic font-medium text-dawn-gold">
            every kind of support.
          </span>
        </motion.h1>
        <motion.p
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.16 }}
          className="mt-6 max-w-150 text-[16.5px] leading-relaxed text-mist/70"
        >
          Medical care, legal aid, counseling, and shelter referrals, all
          coordinated from the same anonymous report so a case officer can help
          reduce repeated explanations.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.24 }}
          className="mt-9"
        >
          <Link
            href="/report"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-dawn-gold px-7 py-4 text-[15px] font-semibold text-midnight-deep shadow-[0_4px_24px_rgba(245,167,88,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Start with a report
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
        </motion.div>
      </div>
      <div className="horizon-rule" />
    </section>
  );
}
