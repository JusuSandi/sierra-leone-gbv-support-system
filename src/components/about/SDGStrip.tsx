"use client";

import { motion } from "framer-motion";
import { Scale as ScaleIcon, Users2, Globe2 } from "lucide-react";

const alignments = [
  {
    icon: Users2,
    tag: "SDG 5",
    title: "Gender Equality",
    body: "Expanding safe, accessible channels for survivors to report violence and seek support, regardless of location or income.",
  },
  {
    icon: ScaleIcon,
    tag: "SDG 16",
    title: "Peace, Justice & Strong Institutions",
    body: "Strengthening coordination between police, health, and legal systems so justice institutions actually work together for survivors.",
  },
  {
    icon: Globe2,
    tag: "AU Agenda 2063",
    title: "Aspiration 6",
    body: "Contributing to an Africa where development is people-driven, unleashing the potential of women and youth.",
  },
];

export function SDGStrip() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Aligned with
          </p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[36px]">
            Part of a larger commitment.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {alignments.map((a, i) => (
            <motion.div
              key={a.tag}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.08 }}
              className="rounded-2xl border border-ink/8 bg-white p-7"
            >
              <a.icon
                size={20}
                className="text-safe-teal-deep"
                strokeWidth={1.8}
              />
              <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-dawn-coral">
                {a.tag}
              </p>
              <h3 className="mt-1.5 font-display text-[18px] font-semibold text-midnight">
                {a.title}
              </h3>
              <p className="mt-2.5 text-[13.5px] leading-relaxed text-ink/55">
                {a.body}
              </p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
