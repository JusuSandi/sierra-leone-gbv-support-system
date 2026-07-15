import Link from "next/link";
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  label: string;
  value: string | number;
  icon: LucideIcon;
  href?: string;
  tone?: "default" | "alert" | "gold" | "teal";
  hint?: string;
}

const toneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-white text-midnight",
  alert: "bg-alert text-mist",
  gold: "bg-dawn-gold text-midnight-deep",
  teal: "bg-safe-teal text-mist",
};

const iconToneStyles: Record<NonNullable<StatCardProps["tone"]>, string> = {
  default: "bg-midnight/6 text-midnight",
  alert: "bg-white/15 text-mist",
  gold: "bg-white/25 text-midnight-deep",
  teal: "bg-white/15 text-mist",
};

export function StatCard({ label, value, icon: Icon, href, tone = "default", hint }: StatCardProps) {
  const body = (
    <div
      className={`group relative overflow-hidden rounded-[20px] border border-ink/8 p-5 transition-all duration-300 ${toneStyles[tone]} ${
        href ? "cursor-pointer hover:-translate-y-0.5 hover:shadow-[0_12px_32px_-12px_rgba(18,22,58,0.25)]" : ""
      }`}
    >
      <div className="flex items-start justify-between">
        <span
          className={`flex h-9 w-9 items-center justify-center rounded-full ${iconToneStyles[tone]}`}
        >
          <Icon size={17} strokeWidth={2} />
        </span>
      </div>
      <p className="mt-4 font-display text-[30px] font-semibold leading-none">{value}</p>
      <p
        className={`mt-2 text-[13px] font-medium ${
          tone === "default" ? "text-ink/55" : "opacity-80"
        }`}
      >
        {label}
      </p>
      {hint && (
        <p className={`mt-1 text-[11.5px] ${tone === "default" ? "text-ink/35" : "opacity-60"}`}>
          {hint}
        </p>
      )}
    </div>
  );

  if (!href) return body;
  return <Link href={href}>{body}</Link>;
}
