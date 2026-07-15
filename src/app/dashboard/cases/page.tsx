"use client";

import { Suspense, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { CasesTable } from "@/components/dashboard/CasesTable";
import { Topbar } from "@/components/dashboard/Topbar";
import { listCases, type CaseStage, type StoredCase } from "@/lib/case-store";

const stageFilters: { value: CaseStage | "all" | "open"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "received", label: "Received" },
  { value: "in-review", label: "Under review" },
  { value: "in-progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
];

function CasesPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [cases, setCases] = useState<StoredCase[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const statusParam = searchParams.get("status") ?? "all";
  const urgencyParam = searchParams.get("urgency");
  const assignedParam = searchParams.get("assigned");

  useEffect(() => {
    let active = true;
    setLoading(true);
    listCases()
      .then((items) => {
        if (active) setCases(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load cases.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setStatus = (value: string) => {
    const params = new URLSearchParams(searchParams.toString());
    if (value === "all") params.delete("status");
    else params.set("status", value);
    const next = params.toString();
    router.push(next ? `/dashboard/cases?${next}` : "/dashboard/cases");
  };

  const filtered = useMemo(() => {
    return cases.filter((item) => {
      if (statusParam === "open" && item.stage === "resolved") return false;
      if (statusParam !== "all" && statusParam !== "open" && item.stage !== statusParam) return false;
      if (urgencyParam && item.report.urgency !== urgencyParam) return false;
      if (assignedParam === "unassigned" && item.assignedOfficerId) return false;
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const haystack = `${item.code} ${item.report.location} ${item.report.incidentTypes.join(" ")}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [cases, statusParam, urgencyParam, assignedParam, query]);

  return (
    <>
      <Topbar
        title="Cases"
        subtitle={loading ? "Loading live cases..." : `${filtered.length} of ${cases.length} cases shown`}
      />

      <div className="container-page space-y-5 py-8">
        {error && (
          <p className="rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
            {error}
          </p>
        )}

        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-2">
            {stageFilters.map((filter) => (
              <button
                key={filter.value}
                type="button"
                onClick={() => setStatus(filter.value)}
                className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium transition-colors ${
                  statusParam === filter.value
                    ? "border-midnight bg-midnight text-mist"
                    : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
                }`}
              >
                {filter.label}
              </button>
            ))}
          </div>

          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search by code, location, or type"
            className="w-full max-w-[280px] rounded-full border border-ink/10 bg-white px-4 py-2.5 text-[13px] text-midnight placeholder:text-ink/35 focus:border-dawn-gold focus:outline-none"
          />
        </div>

        {(urgencyParam || assignedParam) && (
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink/45">
            Filtered by:
            {urgencyParam && (
              <span className="rounded-full bg-alert/10 px-2.5 py-1 font-medium text-alert">
                Urgency: {urgencyParam}
              </span>
            )}
            {assignedParam === "unassigned" && (
              <span className="rounded-full bg-dawn-gold/15 px-2.5 py-1 font-medium text-[#a3661f]">
                Unassigned only
              </span>
            )}
            <button
              type="button"
              onClick={() => router.push("/dashboard/cases")}
              className="font-semibold text-dawn-coral underline underline-offset-4"
            >
              Clear
            </button>
          </div>
        )}

        <div className="rounded-[22px] border border-ink/8 bg-white p-6">
          {loading ? <div className="h-40 animate-pulse rounded-2xl bg-ink/5" /> : <CasesTable cases={filtered} />}
        </div>
      </div>
    </>
  );
}

export default function CasesPage() {
  return (
    <Suspense fallback={null}>
      <CasesPageInner />
    </Suspense>
  );
}
