"use client";

import { Suspense, useCallback, useEffect, useMemo, useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowDownAZ,
  CalendarDays,
  ChevronRight,
  Clock,
  Download,
  Filter,
  LayoutGrid,
  Loader2,
  MapPin,
  RefreshCcw,
  Search,
  Table2,
  X,
} from "lucide-react";
import { CasesTable } from "@/components/dashboard/CasesTable";
import { OfficerAvatar, StageBadge, UrgencyBadge } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { listCases, type CaseStage, type StoredCase } from "@/lib/case-store";
import { stageLabels } from "@/lib/dashboard-data";

const stageFilters: { value: CaseStage | "all" | "open"; label: string }[] = [
  { value: "all", label: "All" },
  { value: "open", label: "Open" },
  { value: "received", label: "Received" },
  { value: "in-review", label: "Under review" },
  { value: "in-progress", label: "In progress" },
  { value: "resolved", label: "Resolved" },
];

const incidentOptions = [
  { value: "physical", label: "Physical" },
  { value: "sexual", label: "Sexual" },
  { value: "emotional", label: "Emotional" },
  { value: "economic", label: "Economic" },
  { value: "child-protection", label: "Child protection" },
  { value: "other", label: "Other" },
];

type SortOption = "newest" | "oldest" | "urgency" | "status";

const sortOptions: { value: SortOption; label: string }[] = [
  { value: "newest", label: "Newest first" },
  { value: "oldest", label: "Oldest first" },
  { value: "urgency", label: "Urgency" },
  { value: "status", label: "Status" },
];

const urgencyOrder: Record<string, number> = { immediate: 0, urgent: 1, routine: 2 };
const stageOrder: Record<CaseStage, number> = {
  received: 0,
  "in-review": 1,
  "in-progress": 2,
  resolved: 3,
};

function timeAgo(iso: string) {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.round(diffMs / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hours = Math.round(mins / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.round(hours / 24);
  return `${days}d ago`;
}

const incidentLabels: Record<string, string> = {
  physical: "Physical",
  sexual: "Sexual",
  emotional: "Emotional",
  economic: "Economic",
  "child-protection": "Child protection",
  other: "Other",
};

function CasesPageInner() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const [cases, setCases] = useState<StoredCase[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [viewMode, setViewMode] = useState<"table" | "card">("table");
  const [incidentFilter, setIncidentFilter] = useState<string[]>([]);
  const [dateFrom, setDateFrom] = useState("");
  const [dateTo, setDateTo] = useState("");
  const [showFilters, setShowFilters] = useState(false);

  const statusParam = searchParams.get("status") ?? "all";
  const urgencyParam = searchParams.get("urgency");
  const assignedParam = searchParams.get("assigned");

  const fetchCases = useCallback(async (isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);
    try {
      const items = await listCases();
      setCases(items);
      setError("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Unable to load cases.");
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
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

  const toggleIncidentFilter = (value: string) => {
    setIncidentFilter((prev) =>
      prev.includes(value) ? prev.filter((v) => v !== value) : [...prev, value]
    );
  };

  const clearAllFilters = () => {
    setIncidentFilter([]);
    setDateFrom("");
    setDateTo("");
    setQuery("");
    router.push("/dashboard/cases");
  };

  const hasActiveFilters = incidentFilter.length > 0 || dateFrom || dateTo || urgencyParam || assignedParam;

  // Stats
  const stats = useMemo(() => {
    const total = cases.length;
    const open = cases.filter((c) => c.stage !== "resolved").length;
    const urgent = cases.filter((c) => c.report.urgency === "immediate" && c.stage !== "resolved").length;
    const unassigned = cases.filter((c) => !c.assignedOfficerId && c.stage !== "resolved").length;
    const resolved = cases.filter((c) => c.stage === "resolved").length;
    return { total, open, urgent, unassigned, resolved };
  }, [cases]);

  const filtered = useMemo(() => {
    const result = cases.filter((item) => {
      if (statusParam === "open" && item.stage === "resolved") return false;
      if (statusParam !== "all" && statusParam !== "open" && item.stage !== statusParam) return false;
      if (urgencyParam && item.report.urgency !== urgencyParam) return false;
      if (assignedParam === "unassigned" && item.assignedOfficerId) return false;
      if (incidentFilter.length > 0) {
        const hasMatch = item.report.incidentTypes.some((t) => incidentFilter.includes(t));
        if (!hasMatch) return false;
      }
      if (dateFrom) {
        const from = new Date(dateFrom).getTime();
        if (new Date(item.submittedAt).getTime() < from) return false;
      }
      if (dateTo) {
        const to = new Date(dateTo).getTime() + 86400000; // end of day
        if (new Date(item.submittedAt).getTime() > to) return false;
      }
      if (query.trim()) {
        const q = query.trim().toLowerCase();
        const haystack = `${item.code} ${item.report.location} ${item.report.incidentTypes.join(" ")} ${item.assignedOfficer?.name ?? ""}`.toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      return true;
    });

    // Sort
    result.sort((a, b) => {
      switch (sortBy) {
        case "newest":
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        case "oldest":
          return new Date(a.submittedAt).getTime() - new Date(b.submittedAt).getTime();
        case "urgency":
          return (urgencyOrder[a.report.urgency] ?? 99) - (urgencyOrder[b.report.urgency] ?? 99);
        case "status":
          return stageOrder[a.stage] - stageOrder[b.stage];
        default:
          return 0;
      }
    });

    return result;
  }, [cases, statusParam, urgencyParam, assignedParam, incidentFilter, dateFrom, dateTo, query, sortBy]);

  // Export to CSV
  const exportCSV = () => {
    const headers = ["Code", "Status", "Urgency", "Incident Types", "Location", "Assigned Officer", "Submitted"];
    const rows = filtered.map((c) => [
      c.code,
      stageLabels[c.stage],
      c.report.urgency,
      c.report.incidentTypes.join("; "),
      c.report.location || "Not specified",
      c.assignedOfficer?.name || "Unassigned",
      new Date(c.submittedAt).toLocaleDateString(),
    ]);
    const csv = [headers, ...rows].map((row) => row.map((cell) => `"${cell}"`).join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `cases-export-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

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

        {/* Quick stats */}
        {!loading && (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
            <StatsCard label="Total cases" value={stats.total} color="midnight" />
            <StatsCard label="Open cases" value={stats.open} color="dawn-gold" />
            <StatsCard label="Immediate urgency" value={stats.urgent} color="alert" />
            <StatsCard label="Unassigned" value={stats.unassigned} color="dawn-coral" />
          </div>
        )}

        {/* Controls bar */}
        <div className="flex flex-col gap-4 rounded-[22px] border border-ink/8 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            {/* Stage filters */}
            <div className="flex flex-wrap gap-1.5">
              {stageFilters.map((filter) => (
                <button
                  key={filter.value}
                  type="button"
                  onClick={() => setStatus(filter.value)}
                  className={`rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                    statusParam === filter.value
                      ? "border-midnight bg-midnight text-mist"
                      : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
                  }`}
                >
                  {filter.label}
                </button>
              ))}
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[12px] font-medium text-ink/60 focus:border-dawn-gold focus:outline-none"
            >
              {sortOptions.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div className="flex items-center rounded-lg border border-ink/10 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode("table")}
                className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
                  viewMode === "table" ? "bg-midnight text-mist" : "text-ink/40 hover:text-ink/70"
                }`}
                title="Table view"
              >
                <Table2 size={14} />
              </button>
              <button
                type="button"
                onClick={() => setViewMode("card")}
                className={`flex h-7 w-7 items-center justify-center rounded transition-colors ${
                  viewMode === "card" ? "bg-midnight text-mist" : "text-ink/40 hover:text-ink/70"
                }`}
                title="Card view"
              >
                <LayoutGrid size={14} />
              </button>
            </div>

            {/* Filter toggle */}
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
              className={`flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[12px] font-medium transition-colors ${
                hasActiveFilters
                  ? "border-dawn-gold/40 bg-dawn-gold/10 text-[#a3661f]"
                  : "border-ink/10 bg-white text-ink/55 hover:border-ink/25"
              }`}
            >
              <Filter size={12} />
              Filters
              {hasActiveFilters && (
                <span className="flex h-4 min-w-[16px] items-center justify-center rounded-full bg-dawn-gold px-1 text-[9px] font-bold text-white">
                  {incidentFilter.length + (dateFrom ? 1 : 0) + (dateTo ? 1 : 0) + (urgencyParam ? 1 : 0) + (assignedParam ? 1 : 0)}
                </span>
              )}
            </button>

            {/* Refresh */}
            <button
              type="button"
              onClick={() => fetchCases(true)}
              disabled={refreshing}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/45 transition-colors hover:text-midnight disabled:opacity-45"
              title="Refresh cases"
            >
              <RefreshCcw size={14} className={refreshing ? "animate-spin" : ""} />
            </button>

            {/* Export */}
            <button
              type="button"
              onClick={exportCSV}
              disabled={filtered.length === 0}
              className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[12px] font-medium text-ink/55 transition-colors hover:border-ink/25 hover:text-midnight disabled:opacity-45"
              title="Export to CSV"
            >
              <Download size={12} />
              Export
            </button>
          </div>
        </div>

        {/* Expanded filters panel */}
        {showFilters && (
          <div className="rounded-[18px] border border-ink/8 bg-white p-5">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-midnight">Advanced filters</p>
              {hasActiveFilters && (
                <button
                  type="button"
                  onClick={clearAllFilters}
                  className="text-[12px] font-medium text-dawn-coral hover:underline"
                >
                  Clear all
                </button>
              )}
            </div>

            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {/* Incident type filter */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/35">Incident type</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {incidentOptions.map((opt) => (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => toggleIncidentFilter(opt.value)}
                      className={`rounded-full border px-2.5 py-1 text-[11px] font-medium transition-colors ${
                        incidentFilter.includes(opt.value)
                          ? "border-dawn-gold/40 bg-dawn-gold/10 text-[#a3661f]"
                          : "border-ink/10 bg-white text-ink/50 hover:border-ink/20"
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Date range */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/35">Date range</p>
                <div className="mt-2 flex items-center gap-2">
                  <input
                    type="date"
                    value={dateFrom}
                    onChange={(e) => setDateFrom(e.target.value)}
                    className="flex-1 rounded-lg border border-ink/10 bg-white px-2.5 py-1.5 text-[12px] text-midnight focus:border-dawn-gold focus:outline-none"
                    placeholder="From"
                  />
                  <span className="text-[11px] text-ink/30">to</span>
                  <input
                    type="date"
                    value={dateTo}
                    onChange={(e) => setDateTo(e.target.value)}
                    className="flex-1 rounded-lg border border-ink/10 bg-white px-2.5 py-1.5 text-[12px] text-midnight focus:border-dawn-gold focus:outline-none"
                    placeholder="To"
                  />
                </div>
              </div>

              {/* Quick date buttons */}
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-ink/35">Quick date</p>
                <div className="mt-2 flex flex-wrap gap-1.5">
                  {[
                    { label: "Today", days: 0 },
                    { label: "Last 7 days", days: 7 },
                    { label: "Last 30 days", days: 30 },
                    { label: "Last 90 days", days: 90 },
                  ].map((preset) => (
                    <button
                      key={preset.label}
                      type="button"
                      onClick={() => {
                        const to = new Date();
                        const from = new Date();
                        from.setDate(from.getDate() - preset.days);
                        setDateFrom(from.toISOString().slice(0, 10));
                        setDateTo(to.toISOString().slice(0, 10));
                      }}
                      className="rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-medium text-ink/50 hover:border-ink/20"
                    >
                      {preset.label}
                    </button>
                  ))}
                  {(dateFrom || dateTo) && (
                    <button
                      type="button"
                      onClick={() => { setDateFrom(""); setDateTo(""); }}
                      className="rounded-full border border-alert/15 bg-alert/5 px-2.5 py-1 text-[11px] font-medium text-alert"
                    >
                      Clear dates
                    </button>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active filter pills */}
        {(urgencyParam || assignedParam || incidentFilter.length > 0 || dateFrom || dateTo) && (
          <div className="flex flex-wrap items-center gap-2 text-[12px] text-ink/45">
            Filtered by:
            {urgencyParam && (
              <span className="inline-flex items-center gap-1 rounded-full bg-alert/10 px-2.5 py-1 font-medium text-alert">
                Urgency: {urgencyParam}
                <button type="button" onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete("urgency"); router.push(`/dashboard/cases?${p.toString()}`); }}>
                  <X size={10} />
                </button>
              </span>
            )}
            {assignedParam === "unassigned" && (
              <span className="inline-flex items-center gap-1 rounded-full bg-dawn-gold/15 px-2.5 py-1 font-medium text-[#a3661f]">
                Unassigned only
                <button type="button" onClick={() => { const p = new URLSearchParams(searchParams.toString()); p.delete("assigned"); router.push(`/dashboard/cases?${p.toString()}`); }}>
                  <X size={10} />
                </button>
              </span>
            )}
            {incidentFilter.map((t) => (
              <span key={t} className="inline-flex items-center gap-1 rounded-full bg-dawn-gold/10 px-2.5 py-1 font-medium text-[#a3661f]">
                {incidentLabels[t] ?? t}
                <button type="button" onClick={() => toggleIncidentFilter(t)}>
                  <X size={10} />
                </button>
              </span>
            ))}
            {dateFrom && (
              <span className="inline-flex items-center gap-1 rounded-full bg-midnight/8 px-2.5 py-1 font-medium text-midnight">
                From: {dateFrom}
                <button type="button" onClick={() => setDateFrom("")}>
                  <X size={10} />
                </button>
              </span>
            )}
            {dateTo && (
              <span className="inline-flex items-center gap-1 rounded-full bg-midnight/8 px-2.5 py-1 font-medium text-midnight">
                To: {dateTo}
                <button type="button" onClick={() => setDateTo("")}>
                  <X size={10} />
                </button>
              </span>
            )}
            <button
              type="button"
              onClick={clearAllFilters}
              className="font-semibold text-dawn-coral underline underline-offset-4"
            >
              Clear all
            </button>
          </div>
        )}

        {/* Cases display */}
        <div className="rounded-[22px] border border-ink/8 bg-white p-6">
          {loading ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-16 animate-pulse rounded-xl bg-ink/5" />
              ))}
            </div>
          ) : viewMode === "table" ? (
            <CasesTable cases={filtered} />
          ) : (
            <CasesCardView cases={filtered} />
          )}
        </div>
      </div>
    </>
  );
}

function StatsCard({ label, value, color }: { label: string; value: number; color: string }) {
  const colorClasses: Record<string, string> = {
    midnight: "text-midnight",
    "dawn-gold": "text-[#c67e20]",
    alert: "text-alert",
    "dawn-coral": "text-dawn-coral",
  };
  return (
    <div className="rounded-[18px] border border-ink/8 bg-white px-5 py-4">
      <p className={`font-display text-[22px] font-semibold ${colorClasses[color] ?? "text-midnight"}`}>
        {value}
      </p>
      <p className="mt-0.5 text-[12px] text-ink/45">{label}</p>
    </div>
  );
}

function CasesCardView({ cases }: { cases: StoredCase[] }) {
  if (cases.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-ink/15 py-14 text-center">
        <p className="text-[14px] font-medium text-ink/50">No cases match.</p>
        <p className="mt-1 max-w-70 text-[12.5px] text-ink/35">
          Try adjusting your filters or search query.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-3">
      {cases.map((caseItem) => {
        const officer = caseItem.assignedOfficer;
        const incidentSummary =
          caseItem.report.incidentTypes
            .slice(0, 2)
            .map((type) => incidentLabels[type] ?? type)
            .join(", ") || "Not listed";

        return (
          <Link
            key={caseItem.code}
            href={`/dashboard/cases/${caseItem.code}`}
            className="group rounded-[18px] border border-ink/8 p-5 transition-all hover:border-ink/15 hover:shadow-sm"
          >
            <div className="flex items-start justify-between gap-2">
              <p className="font-mono text-[13px] font-semibold tracking-[0.03em] text-midnight group-hover:underline">
                {caseItem.code}
              </p>
              <div className="flex items-center gap-1.5">
                <UrgencyBadge urgency={caseItem.report.urgency} />
                <ChevronRight size={14} className="text-ink/25 group-hover:text-midnight" />
              </div>
            </div>

            <div className="mt-2">
              <StageBadge stage={caseItem.stage} />
            </div>

            <p className="mt-3 text-[12.5px] text-ink/55">{incidentSummary}</p>

            {caseItem.report.location && (
              <p className="mt-1.5 flex items-center gap-1 text-[11.5px] text-ink/40">
                <MapPin size={10} /> {caseItem.report.location}
              </p>
            )}

            <div className="mt-3 flex items-center justify-between border-t border-ink/6 pt-3">
              <div className="flex items-center gap-2">
                {officer ? (
                  <>
                    <OfficerAvatar initials={officer.initials} color={officer.color} size={20} />
                    <span className="text-[11.5px] text-ink/50">{officer.name.split(" ")[0]}</span>
                  </>
                ) : (
                  <span className="text-[11.5px] text-ink/30">Unassigned</span>
                )}
              </div>
              <div className="flex items-center gap-1 text-[11px] text-ink/35">
                <Clock size={10} />
                {timeAgo(caseItem.submittedAt)}
              </div>
            </div>
          </Link>
        );
      })}
    </div>
  );
}

export default function CasesPage() {
  return (
    <Suspense fallback={null}>
      <CasesPageInner />
    </Suspense>
  );
}
