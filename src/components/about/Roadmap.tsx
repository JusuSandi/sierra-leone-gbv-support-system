"use client";

import { motion } from "framer-motion";
import { Carousel } from "@/components/ui/Carousel";
import { Check, Loader2, Circle } from "lucide-react";

const phases = [
  {
    status: "done" as const,
    label: "Phase 1",
    title: "Research & validation",
    body: "Descriptive study across Western Area Urban, Freetown 60 respondents including survivors, social workers, and district gender officers, run with partner NGOs.",
  },
  {
    status: "done" as const,
    label: "Phase 2",
    title: "Platform development",
    body: "Completed the four core modules: anonymous reporting, the case-management dashboard, survivor tracking portal, and emergency resource locator.",
  },
  {
    status: "next" as const,
    label: "Phase 3",
    title: "NGO & MOGCA pilot",
    body: "Formal review with NGO partners and presentation to Sierra Leone's Ministry of Gender and Children's Affairs as a national complement to existing channels.",
  },
  {
    status: "next" as const,
    label: "Phase 4",
    title: "National rollout",
    body: "Phased expansion beyond Freetown, with ongoing monitoring against SDG 5, SDG 16, and AU Agenda 2063 Aspiration 6 targets.",
  },
];

const statusMeta = {
  done: {
    icon: Check,
    label: "Completed",
    cls: "bg-safe-teal/15 text-safe-teal-deep",
  },
  active: {
    icon: Loader2,
    label: "In progress",
    cls: "bg-dawn-gold/15 text-dawn-coral",
  },
  next: { icon: Circle, label: "Planned", cls: "bg-ink/8 text-ink/45" },
};

export function Roadmap() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Where things stand
          </p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-mist sm:text-[36px]">
            From research to national rollout.
          </h2>
        </div>

        <Carousel dark itemClassName="w-[82%] sm:w-[340px]">
          {phases.map((p, i) => {
            const meta = statusMeta[p.status];
            return (
              <motion.div
                key={p.label}
                initial={{ opacity: 0, y: 16 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.06 }}
                className="flex h-full flex-col rounded-2xl border border-white/10 bg-white/[0.03] p-7"
              >
                <span
                  className={`inline-flex w-fit items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold ${meta.cls}`}
                >
                  <meta.icon
                    size={11}
                  />
                  {meta.label}
                </span>
                <p className="mt-5 font-mono text-[11px] uppercase tracking-[0.2em] text-mist/40">
                  {p.label}
                </p>
                <h3 className="mt-1.5 font-display text-[19px] font-semibold text-mist">
                  {p.title}
                </h3>
                <p className="mt-3 text-[13.5px] leading-relaxed text-mist/55">
                  {p.body}
                </p>
              </motion.div>
            );
          })}
        </Carousel>
      </div>
    </section>
  );
}
