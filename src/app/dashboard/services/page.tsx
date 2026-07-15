"use client";

import { useState } from "react";
import { Phone, MapPin, Clock } from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { assistanceEntries, categoryLabels, type ServiceCategory } from "@/components/assistance/data";

const categories: (ServiceCategory | "all")[] = ["all", "medical", "legal", "psychosocial", "shelter"];

export default function DashboardServicesPage() {
  const [category, setCategory] = useState<ServiceCategory | "all">("all");
  const entries =
    category === "all" ? assistanceEntries : assistanceEntries.filter((e) => e.category === category);

  return (
    <>
      <Topbar
        title="Services"
        subtitle="Referral partners officers can direct survivors to for support"
      />

      <div className="container-page space-y-5 py-8">
        <div className="flex flex-wrap gap-2">
          {categories.map((c) => (
            <button
              key={c}
              type="button"
              onClick={() => setCategory(c)}
              className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                category === c
                  ? "border-midnight bg-midnight text-mist"
                  : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
              }`}
            >
              {c === "all" ? "All services" : categoryLabels[c]}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {entries.map((e) => (
            <div key={e.id} className="rounded-[20px] border border-ink/8 bg-white p-5">
              <div className="flex items-start justify-between gap-2">
                <p className="text-[14px] font-semibold leading-snug text-midnight">{e.name}</p>
                <span className="shrink-0 rounded-full bg-mist px-2 py-0.5 text-[10.5px] font-semibold text-ink/50">
                  {categoryLabels[e.category]}
                </span>
              </div>
              <p className="mt-2 text-[12.5px] leading-relaxed text-ink/55">{e.description}</p>
              <div className="mt-3 space-y-1.5 text-[12px] text-ink/45">
                <p className="flex items-center gap-1.5">
                  <MapPin size={12} /> {e.region}
                </p>
                <p className="flex items-center gap-1.5">
                  <Clock size={12} /> {e.hours}
                </p>
                <p className="flex items-center gap-1.5">
                  <Phone size={12} /> {e.contact}
                </p>
              </div>
            </div>
          ))}
        </div>

        <p className="text-[11.5px] text-ink/35">
          This service directory is still managed in code for now (src/components/assistance/data.ts).
          Cases, officers, tracking, and queries are already backed by MongoDB.
        </p>
      </div>
    </>
  );
}
