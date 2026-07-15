"use client";

import { useCallback, useEffect } from "react";
import { LogOut } from "lucide-react";

export function QuickExit() {
  const exit = useCallback(() => {
    window.location.replace(
      "https://www.google.com/maps/@8.460555,-12.4390687,9z?entry=ttu&g_ep=EgoyMDI2MDcwNS4wIKXMDSoASAFQAw%3D%3D",
    );
  }, []);

  useEffect(() => {
    let taps = 0;
    let timer: ReturnType<typeof setTimeout>;
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== "Escape") return;
      taps += 1;
      clearTimeout(timer);
      timer = setTimeout(() => (taps = 0), 700);
      if (taps >= 3) exit();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [exit]);

  return (
    <button
      onClick={exit}
      aria-label="Quick exit this site immediately"
      title="Leave this site immediately (or press Esc three times)"
      className="group inline-flex items-center gap-2 rounded-full bg-alert px-4 py-2 text-sm font-semibold text-white shadow-[0_2px_12px_rgba(198,66,58,0.35)] transition-transform hover:scale-[1.03] active:scale-[0.98]"
    >
      <LogOut size={15} strokeWidth={2.5} />
      <span className="hidden sm:inline">Quick Exit</span>
    </button>
  );
}
