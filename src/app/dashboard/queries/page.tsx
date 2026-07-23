"use client";

import { useEffect, useState } from "react";
import { Building2, Mail } from "lucide-react";
import { QueryStatusBadge } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { listQueries, updateQueryStatus, type QueryStatus, type StoredQuery } from "@/lib/query-store";

const categoryLabels: Record<string, string> = {
  general: "General inquiry",
  partnership: "Partnership",
  media: "Media & press",
  feedback: "Feedback",
  technical: "Technical issue",
};

const statuses: QueryStatus[] = ["new", "in-progress", "resolved"];

export default function QueriesPage() {
  const [queries, setQueries] = useState<StoredQuery[]>([]);
  const [filter, setFilter] = useState<QueryStatus | "all">("all");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const refresh = async () => {
    setQueries(await listQueries());
  };

  useEffect(() => {
    let active = true;
    listQueries()
      .then((items) => {
        if (active) setQueries(items);
      })
      .catch((err) => {
        if (active) setError(err instanceof Error ? err.message : "Unable to load queries.");
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const cycleStatus = async (query: StoredQuery) => {
    setError("");
    const next = statuses[(statuses.indexOf(query.status) + 1) % statuses.length];
    try {
      await updateQueryStatus(query.id, next);
      await refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to update query status.");
    }
  };

  const filtered = filter === "all" ? queries : queries.filter((query) => query.status === filter);

  return (
    <>
      <Topbar title="Queries" subtitle={`${queries.length} inquiries received via the contact form`} />

      <div className="container-page space-y-5 py-8">
        {error && (
          <p className="rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
            {error}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          {(["all", ...statuses] as const).map((status) => (
            <button
              key={status}
              type="button"
              onClick={() => setFilter(status)}
              className={`rounded-full border px-3.5 py-1.5 text-[12.5px] font-medium capitalize transition-colors ${
                filter === status
                  ? "border-midnight bg-midnight text-mist"
                  : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
              }`}
            >
              {status === "all" ? "All" : status.replace("-", " ")}
            </button>
          ))}
        </div>

        {loading ? (
          <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 py-14 text-center">
            <p className="text-[14px] font-medium text-ink/50">No queries here.</p>
            <p className="mt-1 max-w-70 text-[12.5px] text-ink/35">
              Messages sent through the public contact form will show up here.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((query) => (
              <div key={query.id} className="rounded-[20px] border border-ink/8 bg-white p-5">
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-[14px] font-semibold text-midnight">{query.name}</p>
                      <span className="rounded-full bg-mist px-2 py-0.5 text-[11px] font-medium text-ink/45">
                        {categoryLabels[query.category] ?? query.category}
                      </span>
                    </div>
                    <div className="mt-1 flex flex-wrap items-center gap-3 text-[12px] text-ink/40">
                      <span className="flex items-center gap-1">
                        <Mail size={12} /> {query.email}
                      </span>
                      {query.organization && (
                        <span className="flex items-center gap-1">
                          <Building2 size={12} /> {query.organization}
                        </span>
                      )}
                    </div>
                  </div>
                  <button type="button" onClick={() => cycleStatus(query)}>
                    <QueryStatusBadge status={query.status} />
                  </button>
                </div>
                <p className="mt-3 text-[13.5px] leading-relaxed text-ink/65">{query.message}</p>
              </div>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
