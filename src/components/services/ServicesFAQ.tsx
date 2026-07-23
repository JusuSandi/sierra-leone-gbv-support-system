"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus } from "lucide-react";

const faqs = [
  {
    q: "Do I need to select a service to submit a report.",
    a: "No. You can file a report and choose no support right now. If support is needed later, a case officer can add referral services to the case from the dashboard.",
  },
  {
    q: "Will the service provider know my identity.",
    a: "Only what you choose to share with them directly. Your case officer relays the details relevant to that referral, never your name unless you provide it yourself during that specific contact.",
  },
  {
    q: "Can I request more than one kind of support.",
    a: "Yes. Most survivors are connected to more than one service, medical and psychosocial together is common. Select everything that applies in your report.",
  },
  {
    q: "What if I am not in Freetown.",
    a: "Referral partners are expanding across districts as part of the national rollout. Your case officer will connect you to the closest available service and note gaps for future coverage.",
  },
  {
    q: "Can I change my mind about a referral later.",
    a: "Yes. A case officer can update, complete, or cancel a referral, and your tracking page will show the current referral status.",
  },
];

export function ServicesFAQ() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-140">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            Common questions
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            About referrals and services.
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
