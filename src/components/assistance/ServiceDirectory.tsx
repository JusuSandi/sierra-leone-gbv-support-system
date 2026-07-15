"use client";

import { useMemo, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Clock, Phone, Stethoscope, Scale, HeartPulse, Home as HomeIcon, DoorOpen } from "lucide-react";
import {
  assistanceEntries,
  categoryLabels,
  regions,
  type ServiceCategory,
} from "./data";

const categoryIcons: Record<ServiceCategory, typeof Stethoscope> = {
  medical: Stethoscope,
  legal: Scale,
  psychosocial: HeartPulse,
  shelter: HomeIcon,
};

const categoryFilters: { value: ServiceCategory | "all"; label: string }[] = [
  { value: "all", label: "All services" },
  { value: "medical", label: "Medical" },
  { value: "legal", label: "Legal" },
  { value: "psychosocial", label: "Counseling" },
  { value: "shelter", label: "Shelter" },
];

export function ServiceDirectory() {
  const [category, setCategory] = useState<ServiceCategory | "all">("all");
  const [region, setRegion] = useState("All regions");

  const filtered = useMemo(() => {
    return assistanceEntries.filter((e) => {
      const matchesCategory = category === "all" || e.category === category;
      const matchesRegion = region === "All regions" || e.region === region;
      return matchesCategory && matchesRegion;
    });
  }, [category, region]);

  return (
    <section className="bg-mist py-24">
      <div className="container-page">
        <div className="mb-12 flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
          <div className="max-w-[560px]">
            <p className="eyebrow mb-4 text-dusk">Find support nearby</p>
            <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-midnight sm:text-[38px]">
              A directory of verified services.
            </h2>
          </div>

          <select
            value={region}
            onChange={(e) => setRegion(e.target.value)}
            className="h-fit rounded-full border border-ink/12 bg-white px-5 py-3 text-[13.5px] font-medium text-ink/70 focus:border-dawn-gold focus:outline-none"
          >
            {regions.map((r) => (
              <option key={r} value={r}>
                {r}
              </option>
            ))}
          </select>
        </div>

        <div className="mb-10 flex flex-wrap gap-3">
          {categoryFilters.map((c) => (
            <button
              key={c.value}
              onClick={() => setCategory(c.value)}
              className={`rounded-full border px-5 py-2.5 text-[13.5px] font-medium transition-colors duration-200 ${
                category === c.value
                  ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                  : "border-ink/12 bg-white text-ink/60 hover:border-ink/25"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <motion.p
          key={filtered.length}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mb-6 text-[13px] text-ink/40"
        >
          {filtered.length} {filtered.length === 1 ? "service" : "services"} found
        </motion.p>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
          <AnimatePresence mode="popLayout">
            {filtered.map((entry, i) => {
              const Icon = categoryIcons[entry.category];
              return (
                <motion.div
                  key={entry.id}
                  layout
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.35, delay: i * 0.03 }}
                  className="rounded-2xl border border-ink/8 bg-white p-7"
                >
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-dawn-gold/10">
                        <Icon size={17} className="text-dawn-coral" strokeWidth={1.8} />
                      </span>
                      <span className="rounded-full bg-safe-teal/10 px-3 py-1 text-[11.5px] font-medium text-safe-teal-deep">
                        {categoryLabels[entry.category]}
                      </span>
                    </div>
                    <span className="shrink-0 text-[12px] text-ink/40">{entry.region}</span>
                  </div>

                  <h3 className="mt-4 font-display text-[17px] font-semibold text-midnight">
                    {entry.name}
                  </h3>
                  <p className="mt-2 text-[13.5px] leading-relaxed text-ink/55">
                    {entry.description}
                  </p>

                  <div className="mt-5 space-y-2.5 border-t border-ink/8 pt-5">
                    <div className="flex items-start gap-2.5">
                      <Clock size={14} className="mt-0.5 shrink-0 text-ink/35" />
                      <span className="text-[12.5px] text-ink/55">{entry.hours}</span>
                    </div>
                    <div className="flex items-start gap-2.5">
                      <Phone size={14} className="mt-0.5 shrink-0 text-ink/35" />
                      <span className="text-[12.5px] text-ink/55">{entry.contact}</span>
                    </div>
                    {entry.walkInAllowed && (
                      <div className="flex items-start gap-2.5">
                        <DoorOpen size={14} className="mt-0.5 shrink-0 text-ink/35" />
                        <span className="text-[12.5px] text-ink/55">Walk ins welcome</span>
                      </div>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </AnimatePresence>
        </div>

        {filtered.length === 0 && (
          <div className="rounded-2xl border border-dashed border-ink/15 py-16 text-center">
            <p className="text-[14px] text-ink/45">
              No services match those filters yet, try a different region.
            </p>
          </div>
        )}
      </div>
    </section>
  );
}
