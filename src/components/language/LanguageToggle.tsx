"use client";

import { Languages } from "lucide-react";
import { useLanguage, type AppLanguage } from "@/components/language/LanguageProvider";

const languages: { value: AppLanguage; label: string; title: string }[] = [
  { value: "en", label: "Eeglish", title: "English" },
  { value: "kr", label: "Krio", title: "Krio" },
];

export function LanguageToggle({
  fullWidth = false,
  tone = "dark",
}: {
  fullWidth?: boolean;
  tone?: "dark" | "light";
}) {
  const { language, setLanguage } = useLanguage();
  const shellClass =
    tone === "light"
      ? "border-ink/10 bg-white text-midnight"
      : "border-mist/15 bg-white/8 text-mist";
  const inactiveClass =
    tone === "light" ? "text-ink/55 hover:text-midnight" : "text-mist/65 hover:text-mist";

  return (
    <div
      data-no-translate
      className={`inline-flex items-center gap-1.5 rounded-full border p-1 ${shellClass} ${
        fullWidth ? "w-full justify-between" : ""
      }`}
      aria-label="Language selector"
      title="Language selector"
    >
      <Languages size={14} className="ml-2 shrink-0 text-dawn-gold" />
      <div className={`grid grid-cols-2 gap-1 ${fullWidth ? "w-full" : ""}`}>
        {languages.map((item) => {
          const active = item.value === language;
          return (
            <button
              key={item.value}
              type="button"
              onClick={() => setLanguage(item.value)}
              className={`rounded-full px-2.5 py-1 text-[11px] font-bold tracking-wide transition-colors ${
                active ? "bg-dawn-gold text-midnight-deep" : inactiveClass
              }`}
              aria-pressed={active}
              aria-label={`Switch to ${item.title}`}
              title={`Switch to ${item.title}`}
            >
              {item.label}
            </button>
          );
        })}
      </div>
    </div>
  );
}
