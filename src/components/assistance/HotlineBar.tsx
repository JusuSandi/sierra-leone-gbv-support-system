"use client";

import { motion } from "framer-motion";
import { PhoneCall, MessageCircle, Clock } from "lucide-react";

const hotlines = [
  {
    icon: PhoneCall,
    label: "National GBV hotline",
    value: "117",
    detail: "Free, nationwide, available around the clock.",
  },
  {
    icon: MessageCircle,
    label: "Text and chat support",
    value: "116",
    detail: "For when a phone call does not feel safe.",
  },
  {
    icon: Clock,
    label: "Police emergency line",
    value: "999",
    detail: "For situations needing an immediate police response.",
  },
];

export function HotlineBar() {
  return (
    <section className="border-b border-ink/5 bg-mist py-16">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {hotlines.map((h, i) => (
            <motion.a
              key={h.label}
              href={`tel:${h.value}`}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.1 }}
              className="group flex items-center gap-5 rounded-2xl border border-ink/8 bg-white p-6 transition-colors duration-200 hover:border-dawn-gold/40"
            >
              <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-full bg-dawn-gold/10">
                <h.icon size={19} className="text-dawn-coral" strokeWidth={1.8} />
              </span>
              <span>
                <span className="block text-[12.5px] font-medium uppercase tracking-wide text-ink/45">
                  {h.label}
                </span>
                <span className="mt-0.5 block font-display text-[22px] font-semibold text-midnight">
                  {h.value}
                </span>
                <span className="mt-1 block text-[12.5px] leading-relaxed text-ink/50">
                  {h.detail}
                </span>
              </span>
            </motion.a>
          ))}
        </div>
      </div>
    </section>
  );
}
