"use client";

import { motion } from "framer-motion";

const stats = [
  {
    value: "94%",
    label: "of survivors surveyed said they would use a free platform like this",
  },
  { value: "4.9/5", label: "importance rating given to anonymous reporting" },
  {
    value: "19%",
    label:
      "of GBV cases in Sierra Leone are formally reported today, and this platform is designed to help change that",
  },
];

export function TrustBar() {
  return (
    <section className="border-b border-ink/5 bg-mist py-14">
      <div className="container-page">
        <motion.p
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="eyebrow mb-8 text-dusk"
        >
          Why this platform exists
        </motion.p>
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-3 sm:gap-8">
          {stats.map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="border-l-2 border-dawn-gold/50 pl-5"
            >
              <p className="font-display text-[38px] font-semibold leading-none text-midnight">
                {s.value}
              </p>
              <p className="mt-3 max-w-[260px] text-[14px] leading-relaxed text-ink/60">
                {s.label}
              </p>
            </motion.div>
          ))}
        </div>
        <p className="mt-8 text-[12px] text-ink/35">
          Source: 2019 Sierra Leone Demographic &amp; Health Survey; primary
          research with 60 survivors, social workers and district gender
          officers, Western Area Urban, Freetown.
        </p>
      </div>
    </section>
  );
}
