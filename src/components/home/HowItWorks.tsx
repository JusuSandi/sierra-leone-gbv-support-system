"use client";

import { motion } from "framer-motion";
import { PenLine, KeyRound, HeartHandshake } from "lucide-react";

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
    icon: HeartHandshake,
    title: "Follow your case, get connected",
    body: "Use your code anytime to see your case status and reach referral services, medical, legal, or counseling without repeating your story from scratch.",
  },
];

export function HowItWorks() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-14 max-w-[560px]">
          <p className="eyebrow mb-4">How reporting works</p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            Three private steps. No office visit, no retelling your story.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:gap-8">
          {steps.map((s, i) => (
            <motion.div
              key={s.n}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: "-60px" }}
              transition={{ duration: 0.6, delay: i * 0.12 }}
              className="relative rounded-2xl border border-white/8 bg-white/[0.03] p-7"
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
