"use client";

import Link from "next/link";
import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowRight, FileText, KeyRound, MapPinned } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;
const quickPaths = [
  {
    icon: FileText,
    title: "Report privately",
    body: "Report without your name.",
    href: "/report",
    titleClassName: "text-dawn-gold",
  },
  {
    icon: KeyRound,
    title: "Track safely",
    body: "Check case progress.",
    href: "/track",
    titleClassName: "text-mist",
  },
  {
    icon: MapPinned,
    title: "SOS & support",
    body: "Call or find help nearby.",
    href: "/assistance",
    titleClassName: "text-mist",
  },
];

export function Hero() {
  return (
    <section className="relative min-h-[760px] overflow-hidden bg-midnight-deep lg:min-h-[820px]">
      <Image
        src="/images/support-gbv.jpg"
        alt="GBV support awareness image"
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />

      <div className="container-page relative z-10 flex min-h-[760px] flex-col justify-center py-20 lg:min-h-[820px] lg:py-28">
        <div className="hero-readable-copy max-w-[720px]">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/20 bg-midnight-deep/28 px-4 py-1.5 shadow-lg backdrop-blur-[2px]"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-safe-teal animate-pulse-soft" />
            <span className="eyebrow">
              Online GBV Support System
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="text-balance font-display text-[36px] font-semibold leading-[1.08] text-mist drop-shadow-[0_5px_22px_rgba(0,0,0,0.65)] sm:text-[48px] lg:text-[58px]"
          >
            Report privately.
            <br />
            <span className="text-dawn-gold">
              Track safely.
            </span>
            <br />
            Reach support.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.2 }}
            className="mt-6 max-w-[590px] text-[17px] leading-relaxed text-mist/82 drop-shadow-[0_3px_14px_rgba(0,0,0,0.65)]"
          >
            Report safely, track privately, and connect with medical, legal,
            counseling, shelter, or emergency support.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.3 }}
            className="mt-9 flex flex-col gap-3.5 sm:flex-row sm:items-center"
          >
            <Link
              href="/report"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-dawn-gold px-7 py-4 text-[15px] font-semibold text-midnight-deep shadow-[0_4px_24px_rgba(245,167,88,0.4)] transition-transform hover:scale-[1.02] active:scale-[0.98]"
            >
              Report a case anonymously
              <ArrowRight size={16} strokeWidth={2.5} />
            </Link>
            <Link
              href="/assistance"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/30 bg-midnight-deep/45 px-7 py-4 text-[15px] font-semibold text-mist shadow-lg backdrop-blur-[2px] transition-colors hover:bg-midnight-deep/55"
            >
              Find help near me
            </Link>
          </motion.div>

        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.58 }}
          className="mt-7 grid max-w-[760px] grid-cols-1 overflow-hidden rounded-[14px] border border-white/18 bg-midnight-deep/65 shadow-[0_14px_42px_rgba(0,0,0,0.22)] backdrop-blur-[3px] sm:grid-cols-3 lg:mt-8"
        >
          {quickPaths.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group flex min-h-[76px] items-start gap-3 border-b border-white/10 p-3.5 transition-colors hover:bg-white/[0.08] sm:min-h-[86px] sm:border-b-0 sm:border-r sm:p-4 sm:last:border-r-0 lg:min-h-[82px]"
            >
              <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-dawn-gold/16 text-dawn-gold">
                <item.icon size={15} strokeWidth={1.9} />
              </span>
              <span>
                <span className={`block font-display text-[15px] font-semibold leading-snug ${item.titleClassName} sm:text-[16px]`}>
                  {item.title}
                </span>
                <span className="mt-1 block text-[12.5px] leading-snug text-mist/70">
                  {item.body}
                </span>
                <span className="mt-2 inline-flex items-center gap-1.5 text-[12px] font-semibold text-dawn-soft">
                  Open
                  <ArrowRight size={12} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -4 }}
          transition={{ duration: 0.8, ease, delay: 0.45 }}
          className="mt-10 w-fit rounded-2xl border border-white/18 bg-midnight-light/70 px-4 py-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.26)] backdrop-blur-[3px] lg:absolute lg:right-12 lg:top-28 lg:mt-0"
        >
          <p className="text-[11px] text-mist/60">Response window</p>
          <p className="font-display text-[15px] font-semibold text-mist">
            Within 48 hrs
          </p>
        </motion.div>
      </div>

      <div className="horizon-rule" />
    </section>
  );
}
