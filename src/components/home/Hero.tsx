"use client";

import Link from "next/link";
import { motion } from "framer-motion";
import { ShieldCheck, ArrowRight, Fingerprint } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

export function Hero() {
  return (
    <section className="relative overflow-hidden bg-horizon">
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[62%] overflow-hidden">
        <motion.div
          initial={{ y: 90, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 1.6, ease, delay: 0.15 }}
          className="absolute left-1/2 top-[38%] h-[420px] w-[420px] -translate-x-1/2 rounded-full"
          style={{
            background:
              "radial-gradient(circle, rgba(245,167,88,0.9) 0%, rgba(242,118,92,0.55) 45%, rgba(242,118,92,0) 72%)",
          }}
        />
        <svg
          viewBox="0 0 1440 340"
          preserveAspectRatio="none"
          className="absolute bottom-0 h-full w-full"
        >
          <path
            d="M0,260 C180,190 320,230 460,190 C600,150 700,220 860,180 C1000,145 1140,210 1440,170 L1440,340 L0,340 Z"
            fill="#0B0E28"
            opacity="0.9"
          />
          <path
            d="M0,300 C220,250 380,290 560,250 C720,215 880,270 1060,240 C1220,215 1320,260 1440,235 L1440,340 L0,340 Z"
            fill="#0B0E28"
          />
        </svg>
      </div>

      <div className="container-page relative grid grid-cols-1 items-center gap-16 py-20 lg:grid-cols-[1.1fr_0.9fr] lg:py-28">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease }}
            className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-4 py-1.5 backdrop-blur-sm"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-safe-teal animate-pulse-soft" />
            <span className="eyebrow">
              Freetown and nationwide Sierra Leone
            </span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.1 }}
            className="text-balance font-display text-[42px] font-semibold leading-[1.08] text-mist sm:text-[56px] lg:text-[64px]"
          >
            Your story is safe
            <br />
            <span className="italic font-medium text-dawn-gold">
              before it is ever heard.
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease, delay: 0.2 }}
            className="mt-6 max-w-[520px] text-[17px] leading-relaxed text-mist/70"
          >
            Report gender-based violence anonymously, in your own time and
            words. No name, no phone number, no office visit required just a
            private tracking code that stays yours alone, so you can follow your
            case without retelling it to every new person.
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
              href="/track"
              className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 px-7 py-4 text-[15px] font-semibold text-mist transition-colors hover:bg-white/10"
            >
              Track an existing case
            </Link>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.8, delay: 0.5 }}
            className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-3 text-[13px] text-mist/55"
          >
            <span className="inline-flex items-center gap-2">
              No account or ID required
            </span>
            <span className="inline-flex items-center gap-2">
              <Fingerprint size={15} className="text-safe-teal" />
              Nothing is traced back to you
            </span>
            <span>Free to use, always</span>
          </motion.div>
        </div>

        <motion.div
          initial={{ opacity: 0, y: 24, scale: 0.97 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 1, ease, delay: 0.35 }}
          className="relative mx-auto w-full max-w-[380px] animate-drift"
        >
          <div className="rounded-[22px] border border-white/12 bg-white/[0.06] p-6 shadow-[0_30px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
            <div className="flex items-center justify-between">
              <span className="eyebrow text-dawn-soft">Your case</span>
              <span className="rounded-full bg-safe-teal/15 px-2.5 py-1 text-[11px] font-semibold text-safe-teal">
                Under review
              </span>
            </div>

            <p className="mt-5 text-[12px] uppercase tracking-[0.18em] text-mist/45">
              Private tracking code
            </p>
            <p className="mt-1.5 font-mono text-[26px] font-medium tracking-[0.06em] text-mist">
              SL&#8209;4K7P&#8209;2X9Q
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-mist/45">
              Save this code somewhere private. It is the only way to check your
              case status, we never ask who you are.
            </p>

            <div className="mt-6 space-y-3 border-t border-white/10 pt-5">
              {[
                { label: "Report received", done: true },
                { label: "Reviewed by a case officer", done: true },
                { label: "Connected to referral support", done: false },
              ].map((step) => (
                <div key={step.label} className="flex items-center gap-3">
                  <span
                    className={`h-2 w-2 shrink-0 rounded-full ${
                      step.done ? "bg-dawn-gold" : "bg-white/20"
                    }`}
                  />
                  <span
                    className={`text-[13px] ${
                      step.done ? "text-mist/80" : "text-mist/40"
                    }`}
                  >
                    {step.label}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <div className="absolute -left-6 -top-6 hidden rotate-[-6deg] rounded-2xl border border-white/12 bg-midnight-light/90 px-4 py-2.5 shadow-lg backdrop-blur-md sm:block">
            <p className="text-[11px] text-mist/50">Response window</p>
            <p className="font-display text-[15px] font-semibold text-mist">
              Within 48 hrs
            </p>
          </div>
        </motion.div>
      </div>

      <div className="horizon-rule" />
    </section>
  );
}
