"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PhoneCall, FileEdit, MapPinned } from "lucide-react";

const items = [
  {
    icon: PhoneCall,
    title: "In immediate danger",
    body: "Call the police emergency line for urgent help, available any time of day.",
    action: "Call 117",
    href: "tel:117",
  },
  {
    icon: FileEdit,
    title: "Reporting an incident",
    body: "Use the anonymous report form, it takes about ten minutes and needs no name.",
    action: "Start a report",
    href: "/report",
  },
  {
    icon: MapPinned,
    title: "Finding support nearby",
    body: "Browse listed medical, legal, and shelter services across Sierra Leone.",
    action: "View services",
    href: "/services",
  },
];

export function ContactChannels() {
  return (
    <section className="relative overflow-hidden bg-safe-teal-deep py-20">
      <div className="container-page relative">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Before you use this form
          </p>
          <h2 className="text-balance font-display text-[28px] font-semibold leading-tight text-mist sm:text-[32px]">
            Some things are faster to handle elsewhere.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-6 sm:grid-cols-3">
          {items.map((it, i) => (
            <motion.div
              key={it.title}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: i * 0.1 }}
              className="rounded-2xl border border-white/12 bg-white/[0.05] p-7"
            >
              <it.icon size={20} className="text-dawn-soft" strokeWidth={1.8} />
              <h3 className="mt-5 font-display text-[17px] font-semibold text-mist">
                {it.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-mist/60">{it.body}</p>
              <Link
                href={it.href}
                className="mt-5 inline-block text-[13.5px] font-semibold text-dawn-soft underline underline-offset-4"
              >
                {it.action}
              </Link>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
