"use client";

import { motion } from "framer-motion";
import { ShieldCheck, Wallet, Globe2 } from "lucide-react";

const points = [
  {
    icon: Wallet,
    title: "Always free",
    body: "There is no cost to report, track a case, or be connected with any referral.",
  },
  {
    icon: ShieldCheck,
    title: "No ID required",
    body: "Every service listed here can be reached without a name, ID card, or account.",
  },
  {
    icon: Globe2,
    title: "Nationwide network",
    body: "Referral partners span Freetown and districts across Sierra Leone, growing with each phase.",
  },
];

export function EligibilityBar() {
  return (
    <section className="border-b border-ink/5 bg-mist py-16">
      <div className="container-page grid grid-cols-1 gap-8 sm:grid-cols-3">
        {points.map((p, i) => (
          <motion.div
            key={p.title}
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: i * 0.1 }}
            className="border-l-2 border-dawn-gold/50 pl-5"
          >
            <p.icon
              size={18}
              className="mb-3 text-dawn-coral"
              strokeWidth={1.8}
            />
            <p className="font-display text-[17px] font-semibold text-midnight">
              {p.title}
            </p>
            <p className="mt-2 max-w-[280px] text-[13.5px] leading-relaxed text-ink/55">
              {p.body}
            </p>
          </motion.div>
        ))}
      </div>
    </section>
  );
}
