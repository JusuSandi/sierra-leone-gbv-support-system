"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, PhoneCall } from "lucide-react";

export function AssistanceCTA() {
  return (
    <section className="relative overflow-hidden bg-horizon py-24">
      <div className="container-page relative flex flex-col items-center text-center">
        <motion.p
          initial={{ opacity: 0, y: 12 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="mb-6 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]"
        >
          Whenever you are ready
        </motion.p>
        <motion.h2
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.08 }}
          className="text-balance max-w-150 font-display text-[32px] font-semibold leading-tight text-mist sm:text-[42px]"
        >
          Help exists in more than one form.
        </motion.h2>
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.16 }}
          className="mt-4 max-w-[460px] text-[15px] leading-relaxed text-mist/65"
        >
          Call an emergency line, visit a service directly, or file an anonymous report to have a
          case officer coordinate it for you. Any of these is a reasonable place to start.
        </motion.p>
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7, delay: 0.24 }}
          className="mt-9 flex flex-col gap-3.5 sm:flex-row"
        >
          <a
            href="tel:117"
            className="inline-flex items-center justify-center gap-2 rounded-full bg-dawn-gold px-7 py-4 text-[15px] font-semibold text-midnight-deep shadow-[0_4px_24px_rgba(245,167,88,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
          >
            <PhoneCall size={16} strokeWidth={2.5} />
            Call 117
          </a>
          <Link
            href="/report"
            className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 px-7 py-4 text-[15px] font-semibold text-mist transition-colors hover:bg-white/10"
          >
            File an anonymous report
            <ArrowRight size={15} strokeWidth={2.5} />
          </Link>
        </motion.div>
      </div>
    </section>
  );
}
