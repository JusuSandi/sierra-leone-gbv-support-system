"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Who runs Safe Path?",
    a: "Safe Path was designed and developed as a response to research conducted with GBV survivors, social workers, and district gender officers in Western Area Urban, Freetown, in partnership with local NGOs. It is built for formal adoption by NGO partners and presentation to the Ministry of Gender and Children Affairs as a national complement to existing reporting channels.",
  },
  {
    q: "Is this platform affiliated with the police?",
    a: "No. Reporting through Safe Path does not automatically notify police. Case officers can help connect a survivor to law enforcement if and when the survivor chooses that path.",
  },
  {
    q: "How is survivor data kept secure?",
    a: "The platform is built around anonymity by design no names, phone numbers, or device identifiers are collected at the point of reporting. Case data is only accessible to authorized case officers.",
  },
  {
    q: "How is this different from a hotline?",
    a: "A hotline requires a live conversation in real time, often in a language or format that is not accessible to everyone. Safe Path lets someone report at their own pace, in writing, and then track progress afterward without needing to speak to anyone until they are ready.",
  },
  {
    q: "Can our organization partner with Safe Path?",
    a: "Yes. We are actively seeking NGO, healthcare, legal aid, and government partners to strengthen the referral network behind the platform. Reach out through the contact page to start a conversation.",
  },
];

export function AboutFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            About the project
          </p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-mist sm:text-[36px]">
            Questions we get asked often.
          </h2>
        </div>

        <div className="mx-auto max-w-190 divide-y divide-white/8 border-y border-white/8">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="font-display text-[16.5px] font-medium text-mist">
                    {f.q}
                  </span>
                  <Plus
                    size={18}
                    className={`shrink-0 text-dawn-gold transition-transform duration-300 ${
                      isOpen ? "rotate-45" : ""
                    }`}
                  />
                </button>
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
                      className="overflow-hidden"
                    >
                      <p className="pb-6 max-w-155 text-[14px] leading-relaxed text-mist/60">
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
