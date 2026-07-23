"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Stethoscope,
  Scale,
  HeartPulse,
  Home as HomeIcon,
  Check,
} from "lucide-react";

const categories = [
  {
    key: "medical",
    icon: Stethoscope,
    title: "Medical care",
    tagline: "Confidential examination and treatment",
    body: "Referrals to listed clinics and hospitals for examination, treatment, and follow up care, handled discreetly and without judgment.",
    expect: [
      "A referral to a nearby facility experienced with GBV cases",
      "Confidential examination and documentation, if you want it",
      "Follow up care coordinated through your case officer",
    ],
    stat: { value: "48 hrs", label: "typical time to first contact" },
  },
  {
    key: "legal",
    icon: Scale,
    title: "Legal support",
    tagline: "Understand your options, at no cost",
    body: "Connection to legal aid organizations who can walk you through what reporting to police or pursuing a case might involve, with no pressure to proceed.",
    expect: [
      "A plain language explanation of your legal options",
      "Free legal aid representation where available",
      "No obligation to involve police unless you choose to",
    ],
    stat: { value: "Free", label: "always, for every referral" },
  },
  {
    key: "psychosocial",
    icon: HeartPulse,
    title: "Psychosocial care",
    tagline: "Counseling on your schedule",
    body: "Trained counselors offer trauma informed support, individually or in groups, scheduled around what works for you.",
    expect: [
      "An initial conversation to understand what would help",
      "Ongoing sessions with a consistent counselor",
      "Referral to specialized care for children, if needed",
    ],
    stat: { value: "1 on 1", label: "or group sessions available" },
  },
  {
    key: "shelter",
    icon: HomeIcon,
    title: "Safe shelter",
    tagline: "Emergency and short term housing",
    body: "For survivors who cannot safely return home, referrals to available emergency shelter and short term housing support.",
    expect: [
      "Same day placement in urgent situations",
      "A private, secure location undisclosed to others",
      "Transition planning toward longer term housing",
    ],
    stat: { value: "Same day", label: "in urgent situations" },
  },
];

export function ServiceCategoryTabs() {
  const [active, setActive] = useState(0);
  const current = categories[active];

  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-14 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Four kinds of support
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
            Choose what you need, we handle the coordination.
          </h2>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[0.85fr_1.15fr]">
          <div className="flex gap-3 overflow-x-auto pb-2 lg:flex-col lg:overflow-visible lg:pb-0">
            {categories.map((c, i) => {
              const isActive = i === active;
              return (
                <button
                  key={c.key}
                  onClick={() => setActive(i)}
                  className={`flex shrink-0 items-center gap-4 rounded-2xl border p-5 text-left transition-colors duration-300 lg:shrink ${
                    isActive
                      ? "border-dawn-gold/40 bg-white shadow-[0_16px_40px_rgba(18,22,58,0.08)]"
                      : "border-ink/8 bg-white/50 hover:bg-white"
                  }`}
                >
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full transition-colors duration-300 ${
                      isActive ? "bg-dawn-gold/15" : "bg-ink/5"
                    }`}
                  >
                    <c.icon
                      size={19}
                      strokeWidth={1.8}
                      className={isActive ? "text-dawn-coral" : "text-ink/45"}
                    />
                  </div>
                  <div className="min-w-[140px]">
                    <p
                      className={`font-display text-[15.5px] font-semibold ${
                        isActive ? "text-midnight" : "text-ink/70"
                      }`}
                    >
                      {c.title}
                    </p>
                    <p className="mt-0.5 hidden text-[12.5px] text-ink/45 sm:block">
                      {c.tagline}
                    </p>
                  </div>
                </button>
              );
            })}
          </div>

          <div className="relative overflow-hidden rounded-3xl border border-ink/8 bg-white p-8 sm:p-10">
            <AnimatePresence mode="wait">
              <motion.div
                key={current.key}
                initial={{ opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -14 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <div className="flex items-center justify-between gap-4">
                  <h3 className="font-display text-[24px] font-semibold text-midnight">
                    {current.title}
                  </h3>
                  <div className="shrink-0 rounded-2xl bg-horizon-soft px-4 py-3 text-right">
                    <p className="font-display text-[19px] font-semibold text-mist">
                      {current.stat.value}
                    </p>
                    <p className="text-[10.5px] uppercase tracking-wide text-mist/60">
                      {current.stat.label}
                    </p>
                  </div>
                </div>

                <p className="mt-4 max-w-[480px] text-[14.5px] leading-relaxed text-ink/60">
                  {current.body}
                </p>

                <div className="mt-8 space-y-3.5 border-t border-ink/8 pt-6">
                  <p className="text-[12.5px] font-semibold uppercase tracking-wide text-ink/40">
                    What to expect
                  </p>
                  {current.expect.map((item) => (
                    <div key={item} className="flex items-start gap-3">
                      <span className="mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-safe-teal/12">
                        <Check
                          size={11}
                          className="text-safe-teal-deep"
                          strokeWidth={2.5}
                        />
                      </span>
                      <span className="text-[14px] leading-relaxed text-ink/70">
                        {item}
                      </span>
                    </div>
                  ))}
                </div>
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </div>
    </section>
  );
}
