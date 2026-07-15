"use client";

import { motion } from "framer-motion";

const shortcomings = [
  {
    n: "i",
    title: "Unsafe, inaccessible reporting",
    body: "Survivors must physically visit a police station or NGO office risking re-traumatization, stigma, being seen by their perpetrator, or simply living too far away.",
  },
  {
    n: "ii",
    title: "No structured case management",
    body: "Police, medical staff, and legal aid rarely coordinate. Without one digital system tracking a case, effort is duplicated and details fall through the cracks.",
  },
  {
    n: "iii",
    title: "No survivor-facing tracking",
    body: "Survivors have no way to see what's happening with their own case. That silence erodes trust in the very systems meant to help them.",
  },
  {
    n: "iv",
    title: "Re-traumatization from repetition",
    body: "Without a shared record, survivors retell their story to every new provider turning disclosure into a repeated psychological burden.",
  },
];

export function MissionSection() {
  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="grid grid-cols-1 gap-14 lg:grid-cols-[0.85fr_1.15fr]">
          <div>
            <p className="eyebrow mb-4 text-dusk">The problem</p>
            <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-midnight sm:text-[36px]">
              Four shortcomings, one coordinated response.
            </h2>
            <p className="mt-5 max-w-[380px] text-[14.5px] leading-relaxed text-ink/60">
              These gaps were identified directly from GBV survivors, social
              workers, and district gender officers across Western Area Urban,
              Freetown not assumed from a distance.
            </p>
          </div>

          <div className="space-y-0 divide-y divide-ink/8 border-y border-ink/8">
            {shortcomings.map((s, i) => (
              <motion.div
                key={s.n}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.55, delay: i * 0.08 }}
                className="flex gap-6 py-7"
              >
                <span className="font-display text-[22px] font-semibold italic text-dawn-coral/70">
                  {s.n}
                </span>
                <div>
                  <h3 className="font-display text-[17.5px] font-semibold text-midnight">
                    {s.title}
                  </h3>
                  <p className="mt-2 max-w-[520px] text-[14px] leading-relaxed text-ink/60">
                    {s.body}
                  </p>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
