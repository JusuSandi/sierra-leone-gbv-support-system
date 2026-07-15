"use client";

import { Check } from "lucide-react";
import { cn } from "@/lib/utils";

export function OptionCard({
  label,
  hint,
  selected,
  onClick,
  multi = false,
}: {
  label: string;
  hint?: string;
  selected: boolean;
  onClick: () => void;
  multi?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      aria-pressed={selected}
      className={cn(
        "flex w-full items-start gap-4 rounded-2xl border p-5 text-left transition-all duration-200",
        selected
          ? "border-dawn-gold/50 bg-dawn-gold/8 shadow-[0_8px_24px_rgba(245,167,88,0.12)]"
          : "border-ink/10 bg-white hover:border-ink/20 hover:bg-ink/[0.02]",
      )}
    >
      <span
        className={cn(
          "mt-0.5 flex h-5 w-5 shrink-0 items-center justify-center border-2 transition-colors duration-200",
          multi ? "rounded-md" : "rounded-full",
          selected
            ? "border-dawn-gold bg-dawn-gold"
            : "border-ink/20 bg-transparent",
        )}
      >
        {selected && (
          <Check size={12} strokeWidth={3} className="text-midnight-deep" />
        )}
      </span>
      <span>
        <span
          className={cn(
            "block text-[14.5px] font-semibold",
            selected ? "text-midnight" : "text-ink/80",
          )}
        >
          {label}
        </span>
        {hint && (
          <span className="mt-1 block text-[13px] leading-relaxed text-ink/50">
            {hint}
          </span>
        )}
      </span>
    </button>
  );
}
