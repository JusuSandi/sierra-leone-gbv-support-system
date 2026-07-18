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
    body: "Submit a GBV report without giving your name.",
    href: "/report",
  },
  {
    icon: KeyRound,
    title: "Track safely",
    body: "Use your private code to follow case progress.",
    href: "/track",
  },
  {
    icon: MapPinned,
    title: "Get support",
    body: "Find emergency and referral services near you.",
    href: "/assistance",
  },
];

export function Hero() {
  return (
    <section className="relative min-h-[760px] overflow-hidden bg-midnight-deep lg:min-h-[820px]">
      <Image
        src="/images/hero-support.jpg"
        alt="Two hands reaching toward each other, symbolizing support and hope"
        fill
        priority
        sizes="100vw"
        className="absolute inset-0 h-full w-full object-cover object-center"
      />
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-midnight-deep/72 via-midnight/22 to-dawn-coral/54" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "linear-gradient(90deg, rgba(11,14,40,0.9) 0%, rgba(11,14,40,0.68) 42%, rgba(11,14,40,0.24) 72%, rgba(11,14,40,0.06) 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-gradient-to-t from-midnight-deep/80 to-transparent" />

      <div className="container-page relative z-10 flex min-h-[760px] flex-col justify-center py-20 lg:min-h-[820px] lg:py-28">
        <div className="max-w-[720px]">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/18 bg-midnight-deep/35 px-4 py-1.5 shadow-lg backdrop-blur-sm"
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
            className="text-balance font-display text-[43px] font-semibold leading-[1.04] text-mist drop-shadow-[0_5px_22px_rgba(0,0,0,0.65)] sm:text-[58px] lg:text-[72px]"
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
            A confidential online GBV support system for anonymous reporting,
            private case tracking, officer follow-up, and connection to medical,
            legal, counseling, shelter, and emergency services.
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
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/24 bg-midnight-deep/20 px-7 py-4 text-[15px] font-semibold text-mist shadow-lg backdrop-blur-sm transition-colors hover:bg-white/10"
            >
              Find help near me
            </Link>
          </motion.div>

        </div>

        <motion.div
          initial={{ opacity: 0, y: 22 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease, delay: 0.58 }}
          className="mt-14 grid max-w-[980px] grid-cols-1 overflow-hidden rounded-[24px] border border-white/16 bg-white/[0.08] shadow-[0_28px_80px_rgba(0,0,0,0.32)] backdrop-blur-xl sm:grid-cols-3"
        >
          {quickPaths.map((item) => (
            <Link
              key={item.title}
              href={item.href}
              className="group flex min-h-[128px] items-start gap-4 border-b border-white/10 p-5 transition-colors hover:bg-white/[0.08] sm:border-b-0 sm:border-r sm:last:border-r-0"
            >
              <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-dawn-gold/14 text-dawn-gold">
                <item.icon size={19} strokeWidth={1.8} />
              </span>
              <span>
                <span className="block font-display text-[18px] font-semibold text-mist">
                  {item.title}
                </span>
                <span className="mt-1.5 block text-[13px] leading-relaxed text-mist/65">
                  {item.body}
                </span>
                <span className="mt-4 inline-flex items-center gap-1.5 text-[12.5px] font-semibold text-dawn-soft">
                  Open
                  <ArrowRight size={13} className="transition-transform group-hover:translate-x-0.5" />
                </span>
              </span>
            </Link>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20, rotate: -4 }}
          animate={{ opacity: 1, y: 0, rotate: -4 }}
          transition={{ duration: 0.8, ease, delay: 0.45 }}
          className="mt-10 w-fit rounded-2xl border border-white/18 bg-midnight-light/88 px-4 py-2.5 shadow-[0_18px_45px_rgba(0,0,0,0.32)] backdrop-blur-md lg:absolute lg:right-12 lg:top-28 lg:mt-0"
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
