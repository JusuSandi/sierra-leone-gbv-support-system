"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, FileEdit, HeartHandshake, UserCheck } from "lucide-react";

const actions = [
  {
    icon: FileEdit,
    title: "Anonymous survivor intake",
    body: "The report form captures incident type, urgency, location context, and support needs without asking for identity details.",
    href: "/report",
    action: "Open report form",
    className: "bg-horizon-soft text-mist",
    iconClassName: "text-dawn-gold",
    bodyClassName: "text-mist/65",
    linkClassName: "bg-dawn-gold text-midnight-deep",
  },
  {
    icon: UserCheck,
    title: "Officer case workflow",
    body: "Authorized officials review reports, assign responsibility, update case stages, and keep internal notes organized.",
    href: "/login",
    action: "Officer login",
    className: "border border-ink/8 bg-white text-midnight",
    iconClassName: "text-safe-teal",
    bodyClassName: "text-ink/60",
    linkClassName: "bg-midnight text-mist",
  },
  {
    icon: HeartHandshake,
    title: "Referral coordination",
    body: "Cases can be connected to medical, legal, counseling, shelter, or emergency services, then shown on the survivor tracking page.",
    href: "/services",
    action: "View services",
    className: "bg-safe-teal-deep text-mist",
    iconClassName: "text-dawn-soft",
    bodyClassName: "text-mist/65",
    linkClassName: "bg-dawn-soft text-midnight-deep",
  },
];

export function ActionCards() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-150">
            <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
              What the system does
            </p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
              From first report to coordinated follow-up.
            </h2>
          </div>
          <p className="max-w-[360px] text-[14px] leading-relaxed text-ink/60">
            Survivor-facing help and official case workflow now sit in one
            connected pathway, so support does not stop after a report is
            submitted.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {actions.map((item, index) => (
            <motion.div
              key={item.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: index * 0.08 }}
              className={`group relative flex min-h-[330px] flex-col overflow-hidden rounded-3xl p-8 shadow-[0_18px_50px_rgba(18,22,58,0.08)] ${item.className}`}
            >
              <item.icon size={26} className={item.iconClassName} strokeWidth={1.8} />
              <h3 className="mt-6 font-display text-[24px] font-semibold">
                {item.title}
              </h3>
              <p className={`mt-3 max-w-[360px] text-[14.5px] leading-relaxed ${item.bodyClassName}`}>
                {item.body}
              </p>
              <Link
                href={item.href}
                className={`mt-auto inline-flex w-fit items-center gap-2 rounded-full px-6 py-3.5 text-[14.5px] font-semibold transition-transform group-hover:scale-[1.02] ${item.linkClassName}`}
              >
                {item.action}
                <ArrowRight size={15} strokeWidth={2.5} />
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
