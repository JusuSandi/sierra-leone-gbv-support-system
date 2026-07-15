"use client";

import { motion } from "framer-motion";
import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

const steps = ["Safety", "What happened", "About you", "Support", "Review"];

export function ProgressSteps({ current }: { current: number }) {
  return (
    <div className="mb-12">
      <div className="flex items-center">
        {steps.map((label, i) => {
          const isDone = i < current;
          const isActive = i === current;
          return (
            <div
              key={label}
              className="flex flex-1 items-center last:flex-none"
            >
              <div className="flex flex-col items-center gap-2.5">
                <motion.div
                  animate={{
                    scale: isActive ? 1.08 : 1,
                  }}
                  transition={{ duration: 0.35 }}
                  className={cn(
                    "flex h-9 w-9 items-center justify-center rounded-full border-2 font-mono text-[13px] font-medium transition-colors duration-300",
                    isDone
                      ? "border-dawn-gold bg-dawn-gold text-midnight-deep"
                      : isActive
                        ? "border-dawn-gold bg-transparent text-dawn-gold"
                        : "border-ink/15 bg-transparent text-ink/35",
                  )}
                >
                  {isDone ? <Check size={15} strokeWidth={2.5} /> : i + 1}
                </motion.div>
                <span
                  className={cn(
                    "hidden text-center text-[11.5px] font-medium sm:block",
                    isActive
                      ? "text-midnight"
                      : isDone
                        ? "text-ink/60"
                        : "text-ink/35",
                  )}
                >
                  {label}
                </span>
              </div>
              {i < steps.length - 1 && (
                <div className="mx-2 h-px flex-1 bg-ink/10 sm:mx-3">
                  <motion.div
                    initial={{ scaleX: 0 }}
                    animate={{ scaleX: isDone ? 1 : 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    style={{ transformOrigin: "left" }}
                    className="h-full bg-dawn-gold"
                  />
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
