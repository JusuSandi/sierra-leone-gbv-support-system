"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { FileEdit, Search, ArrowRight } from "lucide-react";

export function ActionCards() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 max-w-[560px]">
          <p className="eyebrow mb-4 text-dusk">Start here</p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
            Whatever brought you here, there is a private next step.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="group relative overflow-hidden rounded-3xl bg-horizon-soft p-10"
          >
            <FileEdit size={26} className="text-dawn-gold" strokeWidth={1.8} />
            <h3 className="mt-6 font-display text-[24px] font-semibold text-mist">
              I want to report an incident
            </h3>
            <p className="mt-3 max-w-[400px] text-[14.5px] leading-relaxed text-mist/65">
              Share what happened in a safe, structured form. It takes about 10
              minutes, can be paused at any time, and ends with your private
              tracking code.
            </p>
            <Link
              href="/report"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-dawn-gold px-6 py-3.5 text-[14.5px] font-semibold text-midnight-deep transition-transform group-hover:scale-[1.02]"
            >
              Begin a report
              <ArrowRight size={15} strokeWidth={2.5} />
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6, delay: 0.1 }}
            className="group relative overflow-hidden rounded-3xl border border-ink/8 bg-white p-10"
          >
            <Search size={26} className="text-safe-teal" strokeWidth={1.8} />
            <h3 className="mt-6 font-display text-[24px] font-semibold text-midnight">
              I already have a tracking code
            </h3>
            <p className="mt-3 max-w-[400px] text-[14.5px] leading-relaxed text-ink/60">
              Enter your code to see what is happening with your case and view
              any referral services connected to it no login required.
            </p>
            <Link
              href="/track"
              className="mt-8 inline-flex items-center gap-2 rounded-full bg-midnight px-6 py-3.5 text-[14.5px] font-semibold text-mist transition-transform group-hover:scale-[1.02]"
            >
              Track my case
              <ArrowRight size={15} strokeWidth={2.5} />
            </Link>
          </motion.div>
        </div>
      </div>
    </section>
  );
}
