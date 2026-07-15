"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Do I need to file a report before using these services.",
    a: "No. Hotlines, shelters, and counseling listed here can be reached directly. Filing a report is a separate, optional step, and your case officer can also arrange referrals for you.",
  },
  {
    q: "Is calling the hotline free.",
    a: "Yes, the national GBV hotline is free to call from any network in Sierra Leone, and it does not appear on an itemized phone bill.",
  },
  {
    q: "What if the nearest listed service is far from me.",
    a: "Call the hotline and describe your area, staff can often point you to a closer option that has not yet been added to this directory.",
  },
  {
    q: "Can someone else call on my behalf.",
    a: "Yes, a friend, family member, or community leader can call or visit a service for you, and can also help you file a report if you are not able to.",
  },
];

export function AssistanceFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 max-w-[560px]">
          <p className="eyebrow mb-4 text-dusk">Common questions</p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
            About reaching help.
          </h2>
        </div>

        <div className="mx-auto max-w-[760px] divide-y divide-ink/8 border-y border-ink/8">
          {faqs.map((f, i) => {
            const isOpen = open === i;
            return (
              <div key={f.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="font-display text-[16.5px] font-medium text-midnight">
                    {f.q}
                  </span>
                  <Plus
                    size={18}
                    className={`shrink-0 text-dawn-coral transition-transform duration-300 ${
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
                      <p className="max-w-[600px] pb-6 text-[14px] leading-relaxed text-ink/55">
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
