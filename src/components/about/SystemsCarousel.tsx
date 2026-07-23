"use client";

import { motion } from "framer-motion";
import { Check, X } from "lucide-react";
import { Carousel } from "@/components/ui/Carousel";

const systems = [
  {
    name: "SafeCity",
    region: "India",
    desc: "A crowd-mapping platform where users pin and share locations of harassment incidents to raise public awareness.",
    features: { report: true, tracking: false, sos: false, referral: false },
  },
  {
    name: "GBVIMS",
    region: "Uganda",
    desc: "A case-management information system used by service providers to log and share GBV case data between organizations.",
    features: { report: true, tracking: false, sos: false, referral: true },
  },
  {
    name: "Rainbo Centre Online",
    region: "Sierra Leone",
    desc: "An informational and outreach presence for Sierra Leone's leading GBV support centre.",
    features: { report: false, tracking: false, sos: false, referral: true },
  },
  {
    name: "Safe Path",
    region: "Sierra Leone, this project",
    desc: "Combines anonymous reporting, structured case management, survivor tracking, and emergency resources in one free platform.",
    features: { report: true, tracking: true, sos: true, referral: true },
    highlight: true,
  },
];

const featureLabels: {
  key: keyof (typeof systems)[number]["features"];
  label: string;
}[] = [
  { key: "report", label: "Anonymous reporting" },
  { key: "tracking", label: "Survivor case tracking" },
  { key: "sos", label: "Emergency SOS" },
  { key: "referral", label: "Referral pathways" },
];

export function SystemsCarousel() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-12 max-w-150">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            What we reviewed
          </p>
          <h2 className="text-balance font-display text-[30px] font-semibold leading-tight text-mist sm:text-[36px]">
            Three existing systems, one confirmed gap.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-mist/55">
            All three lacked survivor case tracking and an emergency SOS feature
            the two capabilities respondents rated most critical.
          </p>
        </div>

        <Carousel dark itemClassName="w-[82%] sm:w-[360px]">
          {systems.map((s, i) => (
            <motion.div
              key={s.name}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: i * 0.06 }}
              className={`h-full rounded-2xl border p-7 ${
                s.highlight
                  ? "border-dawn-gold/40 bg-dawn-gold/8"
                  : "border-white/10 bg-white/[0.03]"
              }`}
            >
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-mist/40">
                {s.region}
              </p>
              <h3 className="mt-2 font-display text-[21px] font-semibold text-mist">
                {s.name}
              </h3>
              <p className="mt-3 text-[13.5px] leading-relaxed text-mist/55">
                {s.desc}
              </p>

              <div className="mt-6 space-y-2.5 border-t border-white/10 pt-5">
                {featureLabels.map((f) => {
                  const has = s.features[f.key];
                  return (
                    <div key={f.key} className="flex items-center gap-2.5">
                      {has ? (
                        <Check size={14} className="shrink-0 text-safe-teal" />
                      ) : (
                        <X size={14} className="shrink-0 text-mist/25" />
                      )}
                      <span
                        className={`text-[13px] ${has ? "text-mist/85" : "text-mist/35"}`}
                      >
                        {f.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          ))}
        </Carousel>
      </div>
    </section>
  );
}
