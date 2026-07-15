"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { FileEdit, LayoutDashboard, KeyRound, Siren, Plus } from "lucide-react";

const objectives = [
  {
    icon: FileEdit,
    title: "Anonymous Incident Reporting Module",
    body: "A structured, low-pressure form that lets survivors describe what happened in their own words and time, with no identifying information required to submit.",
  },
  {
    icon: LayoutDashboard,
    title: "Case Management & Referral Dashboard",
    body: "A shared workspace for case officers, coordinating police, medical, and legal aid response so no report sits unseen and no effort is duplicated.",
  },
  {
    icon: KeyRound,
    title: "Survivor Case Tracking Number",
    body: "A private, unique code generated at submission. It is the only way to check status, with nothing tying it back to survivor identity.",
  },
  {
    icon: Siren,
    title: "Emergency SOS & Resource Locator",
    body: "One-tap access to urgent help and a map of the nearest verified medical, legal, and shelter services for urgent moments.",
  },
];

export function ObjectivesAccordion() {
  const [open, setOpen] = useState<number | null>(0);

  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 max-w-[560px]">
          <p className="eyebrow mb-4 text-dusk">What we set out to build</p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[36px]">
            Four modules, one coordinated system.
          </h2>
        </div>

        <div className="mx-auto max-w-[800px] space-y-3">
          {objectives.map((o, i) => {
            const isOpen = open === i;
            return (
              <div
                key={o.title}
                className={`overflow-hidden rounded-2xl border transition-colors ${
                  isOpen
                    ? "border-dawn-gold/40 bg-white"
                    : "border-ink/8 bg-white"
                }`}
              >
                <button
                  onClick={() => setOpen(isOpen ? null : i)}
                  aria-expanded={isOpen}
                  className="flex w-full items-center gap-5 px-6 py-5 text-left"
                >
                  <div
                    className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-full transition-colors ${
                      isOpen ? "bg-dawn-gold/15" : "bg-ink/5"
                    }`}
                  >
                    <o.icon
                      size={17}
                      strokeWidth={1.8}
                      className={isOpen ? "text-dawn-coral" : "text-ink/50"}
                    />
                  </div>
                  <span className="flex-1 font-display text-[16.5px] font-semibold text-midnight">
                    {o.title}
                  </span>
                  <Plus
                    size={18}
                    className={`shrink-0 text-ink/40 transition-transform duration-300 ${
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
                      <p className="px-6 pb-6 pl-[76px] max-w-[560px] text-[14px] leading-relaxed text-ink/60">
                        {o.body}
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
