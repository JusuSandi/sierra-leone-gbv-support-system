"use client";

import { motion } from "framer-motion";
import { Clock, Mail, MapPin, ShieldCheck } from "lucide-react";

export function ContactInfoPanel() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.55 }}
      className="rounded-[28px] bg-horizon-soft p-8 sm:p-10"
    >
      <p className="inline-flex rounded-full bg-dawn-gold px-5 py-2.5 text-[15px] font-extrabold uppercase tracking-wide text-midnight-deep shadow-[0_4px_18px_rgba(245,167,88,0.35)] sm:text-[16px]">
        Response times
      </p>
      <h3 className="mt-4 font-display text-[22px] font-semibold text-mist">
        What to expect after you write to us.
      </h3>

      <div className="mt-8 space-y-6">
        <div className="flex items-start gap-4">
          <Clock
            size={18}
            className="mt-0.5 shrink-0 text-dawn-soft"
            strokeWidth={1.8}
          />
          <div>
            <p className="text-[14px] font-semibold text-mist">
              Two business days
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-mist/60">
              Our small team reviews every message and replies within two
              business days.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <Mail
            size={18}
            className="mt-0.5 shrink-0 text-dawn-soft"
            strokeWidth={1.8}
          />
          <div>
            <p className="text-[14px] font-semibold text-mist">
              Reply by email
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-mist/60">
              We reply to the address you provide, we never call unannounced.
            </p>
          </div>
        </div>

        <div className="flex items-start gap-4">
          <MapPin
            size={18}
            className="mt-0.5 shrink-0 text-dawn-soft"
            strokeWidth={1.8}
          />
          <div>
            <p className="text-[14px] font-semibold text-mist">
              Based in Freetown
            </p>
            <p className="mt-1 text-[13px] leading-relaxed text-mist/60">
              Coordinated with partner organizations across Western Area Urban.
            </p>
          </div>
        </div>
      </div>

      <div className="mt-8 flex items-start gap-3 rounded-2xl border border-white/12 bg-white/[0.06] p-5">
        <ShieldCheck size={16} className="mt-0.5 shrink-0 text-safe-teal" />
        <p className="text-[12.5px] leading-relaxed text-mist/70">
          This form is for general inquiries only, it is not monitored for
          urgent safety concerns. Please use the report form or the hotline for
          anything time sensitive.
        </p>
      </div>
    </motion.div>
  );
}
