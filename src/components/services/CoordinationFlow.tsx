"use client";

import { motion } from "framer-motion";
import {
  FileEdit,
  UserCheck,
  Stethoscope,
  Scale,
  HeartPulse,
  Home as HomeIcon,
} from "lucide-react";

const branches = [
  { icon: Stethoscope, label: "Medical" },
  { icon: Scale, label: "Legal" },
  { icon: HeartPulse, label: "Psychosocial" },
  { icon: HomeIcon, label: "Shelter" },
];

export function CoordinationFlow() {
  return (
    <section className="bg-midnight-deep py-24">
      <div className="container-page">
        <div className="mb-16 max-w-150">
          <p className="mb-4 inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
            How coordination works
          </p>
          <h2 className="text-balance font-display text-[32px] font-semibold leading-tight text-mist sm:text-[38px]">
            You tell your story once, it reaches everyone who needs it.
          </h2>
          <p className="mt-4 text-[14.5px] leading-relaxed text-mist/55">
            Instead of repeating your account to a hospital, then a lawyer, then
            a counselor, one case officer relays only what is necessary to each
            service you select.
          </p>
        </div>

        <div className="flex flex-col items-center gap-10 lg:flex-row lg:items-stretch lg:gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55 }}
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-dawn-gold/30 bg-dawn-gold/8 p-7 text-center lg:w-[220px] lg:shrink-0"
          >
            <FileEdit size={22} className="text-dawn-gold" strokeWidth={1.8} />
            <p className="mt-3 font-display text-[16px] font-semibold text-mist">
              Your anonymous report
            </p>
            <p className="mt-1.5 text-[12.5px] text-mist/55">Submitted once</p>
          </motion.div>

          <div className="flex items-center justify-center lg:w-[64px]">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.2 }}
              style={{ transformOrigin: "left" }}
              className="h-px w-16 rotate-90 bg-gradient-to-r from-dawn-gold/60 to-transparent lg:h-px lg:w-full lg:rotate-0"
            />
          </div>

          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.55, delay: 0.15 }}
            className="flex w-full flex-col items-center justify-center rounded-2xl border border-white/12 bg-white/[0.05] p-7 text-center lg:w-[220px] lg:shrink-0"
          >
            <UserCheck size={22} className="text-safe-teal" strokeWidth={1.8} />
            <p className="mt-3 font-display text-[16px] font-semibold text-mist">
              A case officer reviews it
            </p>
            <p className="mt-1.5 text-[12.5px] text-mist/55">
              Within about 48 hours
            </p>
          </motion.div>

          <div className="flex items-center justify-center lg:w-[64px]">
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: 0.35 }}
              style={{ transformOrigin: "left" }}
              className="h-px w-16 rotate-90 bg-gradient-to-r from-safe-teal/60 to-transparent lg:h-px lg:w-full lg:rotate-0"
            />
          </div>

          <div className="grid w-full grid-cols-2 gap-3 lg:w-auto lg:grid-cols-1">
            {branches.map((b, i) => (
              <motion.div
                key={b.label}
                initial={{ opacity: 0, x: 16 }}
                whileInView={{ opacity: 1, x: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: 0.45 + i * 0.08 }}
                className="flex items-center gap-3 rounded-xl border border-white/10 bg-white/[0.03] px-4 py-3.5"
              >
                <b.icon
                  size={16}
                  className="shrink-0 text-dawn-soft"
                  strokeWidth={1.8}
                />
                <span className="text-[13.5px] font-medium text-mist/85">
                  {b.label}
                </span>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
