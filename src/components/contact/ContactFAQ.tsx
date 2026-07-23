"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Should I use this form to report an incident.",
    a: "No, please use the anonymous report form instead. This contact form is for general questions, partnerships, media, and feedback, and is not designed for case related detail.",
  },
  {
    q: "Is anything I write here kept anonymous.",
    a: "This form asks for your name and email so we can reply, it is not anonymous the way the report form is. If you need anonymity, the report form is the right place.",
  },
  {
    q: "How can my organization partner with Safe Path.",
    a: "Select partnership or NGO collaboration as your topic and describe your organization, we route these to our partnerships team directly.",
  },
  {
    q: "I found a bug on the platform, where do I report it.",
    a: "Choose technical issue as your topic and describe what happened, including the page you were on, so we can look into it quickly.",
  },
];

export function ContactFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Before you write in
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            A few quick answers.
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
                      <p className="max-w-150 pb-6 text-[14px] leading-relaxed text-mist/60">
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
