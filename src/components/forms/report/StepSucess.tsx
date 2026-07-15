"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Check, Copy, ShieldCheck, ArrowRight } from "lucide-react";

const ease = [0.16, 1, 0.3, 1] as const;

export function StepSuccess({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 2200);
    } catch {
      setCopied(false);
    }
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.55, ease }}
      className="flex flex-col items-center text-center"
    >
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.6, ease, delay: 0.1 }}
        className="flex h-16 w-16 items-center justify-center rounded-full bg-safe-teal/12"
      >
        <ShieldCheck
          size={28}
          className="text-safe-teal-deep"
          strokeWidth={1.8}
        />
      </motion.div>

      <h2 className="mt-7 text-balance font-display text-[28px] font-semibold leading-tight text-midnight sm:text-[34px]">
        Report Submitted Safely
      </h2>
      <p className="mt-4 max-w-[460px] text-[14.5px] leading-relaxed text-ink/60">
        Thank you. Your incident report has been received securely. Your
        tracking information has been generated.
      </p>

      <motion.div
        initial={{ opacity: 0, y: 20, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.7, ease, delay: 0.2 }}
        className="mt-9 w-full max-w-[380px] rounded-[22px] bg-horizon-soft p-7"
      >
        <p className="eyebrow text-dawn-soft">Your private tracking code</p>
        <p className="mt-3 font-mono text-[30px] font-medium tracking-[0.06em] text-mist">
          {code}
        </p>
        <button
          type="button"
          onClick={copyCode}
          className="mt-5 inline-flex items-center gap-2 rounded-full border border-white/20 px-5 py-2.5 text-[13.5px] font-semibold text-mist transition-colors hover:bg-white/10"
        >
          {copied ? <Check size={15} /> : <Copy size={15} />}
          {copied ? "Copied" : "Copy code"}
        </button>
      </motion.div>

      <div className="mt-10 flex flex-col gap-3.5 sm:flex-row">
        <Link
          href="/track"
          className="inline-flex items-center justify-center gap-2 rounded-full bg-midnight px-7 py-3.5 text-[14.5px] font-semibold text-mist transition-transform hover:scale-[1.02] active:scale-[0.98]"
        >
          Track my case
          <ArrowRight size={15} strokeWidth={2.5} />
        </Link>
        <Link
          href="/assistance"
          className="inline-flex items-center justify-center gap-2 rounded-full border border-ink/15 px-7 py-3.5 text-[14.5px] font-semibold text-ink/70 transition-colors hover:bg-ink/5"
        >
          Browse support services
        </Link>
      </div>
    </motion.div>
  );
}
