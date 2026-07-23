"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { PhoneCall, MapPinned, Users } from "lucide-react";

const items = [
  {
    icon: PhoneCall,
    title: "In immediate danger?",
    body: "Call the emergency line for urgent help, any time of day.",
    action: "117",
    href: "tel:117",
    image: "/images/stopgbv.jpg",
    imageAlt: "Person reaching out for help by making a phone call, representing access to emergency assistance"
  },
  {
    icon: MapPinned,
    title: "Find nearby support",
    body: "Locate medical, police, legal, counseling, and shelter services near you.",
    action: "View resource map",
    href: "/assistance"
  },
  {
    icon: Users,
    title: "Stay informed privately",
    body: "Use your tracking code to see status updates and linked referrals.",
    action: "Track a case",
    href: "/track"
  },
];

export function SupportTeaser() {
  return (
    <section className="relative overflow-hidden bg-safe-teal-deep py-24">
      <div className="container-page relative">
        <div className="mb-12 flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
          <div className="max-w-150">
            <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
              Beyond reporting
            </p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
              You do not have to figure this out alone.
            </h2>
          </div>
          <p className="max-w-95 text-[14px] leading-relaxed text-mist/65">
            The system keeps support visible before, during, and after a report,
            because help should not depend on knowing where to ask.
          </p>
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
              {it.image && (
                <Image
                  src={it.image}
                  alt={it.imageAlt}
                  width={400}
                  height={250}
                  className="mb-4 rounded-xl object-cover"
                  priority
                />
              )}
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