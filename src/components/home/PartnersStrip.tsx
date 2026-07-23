"use client";

import { motion } from "framer-motion";

const partners = [
  "MOGCA",
  "Rainbo Initiative",
  "UN Women Sierra Leone",
  "Sierra Leone Police FSU",
  "Partner NGO Network",
];

export function PartnersStrip() {
  return (
    <section className="border-y border-ink/8 bg-mist py-14">
      <div className="container-page">
        <p className="mx-auto mb-8 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:mx-0 sm:text-[16px]">
          Built alongside
        </p>
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-x-12 gap-y-6 sm:justify-start"
        >
          {partners.map((partner) => (
            <span
              key={partner}
              className="font-display text-[16px] font-medium tracking-tight text-ink/35"
            >
              {partner}
            </span>
          ))}
        </motion.div>
      </div>
    </section>
  );
}
