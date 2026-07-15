"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";

export function AboutCTA() {
  return (
    <section className="relative overflow-hidden bg-horizon py-24">
      <div className="container-page relative flex flex-col items-center text-center">
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
          className="text-balance max-w-[600px] font-display text-[30px] font-semibold leading-tight text-mist sm:text-[38px]"
        >
          Working with survivors, NGOs, and government together.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.1 }}
          className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-mist/65"
        >
          Whether you are a survivor, a service provider, or an organization that
          wants to strengthen Sierra Leone referral pathways, there is a way to
          be part of this.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.2 }}
          className="mt-9 flex flex-col gap-3.5 sm:flex-row"
        >
          <Link
            href="/contact"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-dawn-gold px-7 py-4 text-[15px] font-semibold text-midnight-deep shadow-[0_4px_24px_rgba(245,167,88,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            Partner with us
            <ArrowRight size={16} strokeWidth={2.5} />
          </Link>
          <Link
            href="/report"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-[15px] font-semibold text-mist transition-colors hover:bg-white/10"
          >
            Report a case
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
