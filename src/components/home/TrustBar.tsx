"use client";

import { motion } from "framer-motion";
import { EyeOff, KeyRound, MapPinned, UserCheck } from "lucide-react";

const pillars = [
  {
    icon: EyeOff,
    title: "Anonymous first contact",
    body: "A survivor can report without creating an account or sharing identity details.",
  },
  {
    icon: KeyRound,
    title: "Private case tracking",
    body: "A tracking code lets the survivor check updates without exposing personal contact details.",
  },
  {
    icon: UserCheck,
    title: "Officer follow-up",
    body: "Authorized officials review cases, update stages, and coordinate next steps.",
  },
  {
    icon: MapPinned,
    title: "Referral access",
    body: "Medical, legal, counseling, shelter, and emergency resources are visible from one place.",
  },
];

export function TrustBar() {
  return (
    <section className="border-b border-ink/5 bg-mist py-20">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.6 }}
            className="max-w-[500px]"
          >
            <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
              Built around safety
            </p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
              A support pathway that protects privacy from the first click.
            </h2>
            <p className="mt-4 text-[15px] leading-relaxed text-ink/60">
              From anonymous reporting to officer follow-up, every part of the
              system is designed to reduce exposure and guide survivors toward
              real support services.
            </p>
          </motion.div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {pillars.map((pillar, i) => (
              <motion.div
                key={pillar.title}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                className="rounded-2xl border border-ink/8 bg-white p-6 shadow-[0_14px_36px_rgba(18,22,58,0.05)]"
              >
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-safe-teal/10">
                  <pillar.icon size={18} className="text-safe-teal-deep" strokeWidth={1.8} />
                </div>
                <h3 className="mt-5 font-display text-[17px] font-semibold text-midnight">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-[13.5px] leading-relaxed text-ink/60">
                  {pillar.body}
                </p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
