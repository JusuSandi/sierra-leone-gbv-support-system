"use client";

import { motion } from "framer-motion";
import { HeartHandshake, KeyRound, PenLine, UserCheck } from "lucide-react";

const steps = [
  {
    n: "01",
    icon: PenLine,
    title: "Tell us what happened",
    body: "Answer a short, private form at your own pace with as much or as little detail as you are ready to share. No name, phone number, or login needed.",
  },
  {
    n: "02",
    icon: KeyRound,
    title: "Receive your tracking code",
    body: "A unique code like SL-4K7P-2X9Q is generated instantly. It is the only key to your case, so write it down or memorize it. Nothing is emailed or texted.",
  },
  {
    n: "03",
    icon: UserCheck,
    title: "A case officer reviews it",
    body: "Authorized officials see the case, update the stage, add internal notes, and assign follow-up without exposing your identity.",
  },
  {
    n: "04",
    icon: HeartHandshake,
    title: "Follow your case, get connected",
    body: "Use your code anytime to see your case status and any medical, legal, counseling, or shelter referrals linked by a case officer.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-14 max-w-[660px]">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            How reporting works
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            A clear journey from private report to practical support.
          </h2>
          <p className="mt-4 max-w-130 text-[14.5px] leading-relaxed text-mist/60">
            Every step is designed to reduce fear, avoid repeated storytelling,
            and keep the survivor in control of what happens next.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-4">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="relative rounded-2xl border border-white/8 bg-white/[0.04] p-7 shadow-[0_18px_60px_rgba(0,0,0,0.16)]"
            >
              <span className="font-mono text-[13px] tracking-widest text-dawn-gold/70">
                {s.n}
              </span>
              <div className="mt-5 flex h-11 w-11 items-center justify-center rounded-full bg-dawn-gold/12">
                <s.icon
                  size={19}
                  className="text-dawn-gold"
                  strokeWidth={1.8}
                />
              </div>
              <h3 className="mt-5 font-display text-[19px] font-semibold text-mist">
                {s.title}
              </h3>
              <p className="mt-2.5 text-[14px] leading-relaxed text-mist/55">
                {s.body}
              </p>

              {i < steps.length - 1 && (
                <span className="absolute right-[-17px] top-1/2 hidden h-px w-8 -translate-y-1/2 bg-gradient-to-r from-dawn-gold/40 to-transparent md:block" />
              )}
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  );
}
