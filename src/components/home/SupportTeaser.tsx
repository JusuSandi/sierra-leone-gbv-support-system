"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { PhoneCall, MapPinned, Users } from "lucide-react";

const items = [
  {
    icon: PhoneCall,
    title: "In immediate danger?",
    body: "Call the national GBV hotline for urgent help, any time of day.",
    action: "117",
    href: "tel:117",
  },
  {
    icon: MapPinned,
    title: "Find nearby support",
    body: "Locate the closest medical, police, and shelter services to you.",
    action: "View resource map",
    href: "/assistance",
  },
  {
    icon: Users,
    title: "Speak with a case officer",
    body: "Once your report is reviewed, you can securely message an assigned officer.",
    action: "How it works",
    href: "/services",
  },
];

export function SupportTeaser() {
  return (
    <section className="relative overflow-hidden bg-safe-teal-deep py-24">
      <div className="container-page relative">
        <div className="mb-12 max-w-[560px]">
          <p className="eyebrow mb-4 text-dawn-soft">Beyond reporting</p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            You do not have to figure this out alone.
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
              <p className="mt-2 text-[13.5px] leading-relaxed text-mist/60">
                {it.body}
              </p>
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
