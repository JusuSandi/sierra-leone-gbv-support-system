"use client";

import { motion } from "framer-motion";
import { FolderLock, Route, Users, Landmark } from "lucide-react";

const tips = [
  {
    icon: FolderLock,
    title: "Keep key documents ready",
    body: "Copies of identification, medical records, and anything else you may need, kept somewhere only you can reach.",
  },
  {
    icon: Route,
    title: "Know a safe route",
    body: "A place you can go quickly, and a way to get there that does not depend on someone else's permission.",
  },
  {
    icon: Users,
    title: "Identify one trusted contact",
    body: "Someone you can call or message with a simple, agreed signal if you ever need help fast.",
  },
  {
    icon: Landmark,
    title: "Know your nearest service",
    body: "Use the directory above to find the closest clinic, shelter, or counselor before you need one urgently.",
  },
];

export function SafetyPlanning() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-14 max-w-[580px]">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Planning ahead
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            A few things worth preparing, even before you need them.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-mist/55">
            None of this is required, and none of it should feel urgent to finish today. Small
            preparations can make a hard moment a little easier.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {tips.map((t, i) => (
            <motion.div
              key={t.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.55, delay: i * 0.08 }}
              className="rounded-2xl border border-white/10 bg-white/[0.04] p-6"
            >
              <span className="flex h-10 w-10 items-center justify-center rounded-full bg-dawn-gold/12">
                <t.icon size={17} className="text-dawn-gold" strokeWidth={1.8} />
              </span>
              <h3 className="mt-5 font-display text-[15.5px] font-semibold text-mist">
                {t.title}
              </h3>
              <p className="mt-2 text-[13px] leading-relaxed text-mist/55">{t.body}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
