"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Is my report really anonymous?",
    a: "Yes. We never ask for your name, phone number, or ID. We do not collect your IP address or device information tied to your report. The only thing linking you to your case is the tracking code you choose to keep.",
  },
  {
    q: "What if I lose my tracking code?",
    a: "Because the system does not store your name or contact details, we cannot recover a lost code. This protects the anonymity of the report. We recommend writing it somewhere private and safe, or saving it as a password entry.",
  },
  {
    q: "Does reporting mean police get involved automatically?",
    a: "No. Reporting here starts a private case record and connects you with a case officer. Whether and when to involve police is your decision, made together with the support options you choose.",
  },
  {
    q: "Is this platform free?",
    a: "Yes, completely. There is no cost to report, track a case, or be connected with medical, legal, psychosocial, or shelter referrals.",
  },
  {
    q: "What happens after I submit a report?",
    a: "A case officer reviews it, typically within 48 hours, updates your case status, and can link referral services. You can check progress with your tracking code and decide when it feels safe to contact or visit a service.",
  },
];

export function FAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Common questions
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            Answers before you begin.
          </h2>
        </div>

        <div className="mx-auto max-w-190 divide-y divide-white/8 border-y border-white/8">
          {faqs.map((faq, index) => {
            const isOpen = open === index;
            return (
              <div key={faq.q}>
                <button
                  onClick={() => setOpen(isOpen ? null : index)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center justify-between gap-6 py-6 text-left"
                >
                  <span className="font-display text-[16.5px] font-medium text-mist">
                    {faq.q}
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
                        {faq.a}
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
