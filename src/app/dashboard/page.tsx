"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowUpRight,
  CheckCircle2,
  FolderClock,
  MessageSquareText,
  UserX,
} from "lucide-react";
import { QueryStatusBadge } from "@/components/dashboard/Badges";
import { CasesTable } from "@/components/dashboard/CasesTable";
import { DonutChart } from "@/components/dashboard/DonutChart";
import { StatCard } from "@/components/dashboard/StatCard";
import { Topbar } from "@/components/dashboard/Topbar";
import { TrendChart } from "@/components/dashboard/TrendChart";
import { getDashboardStats, type DashboardStats } from "@/lib/dashboard-data";
import { listQueries, type StoredQuery } from "@/lib/query-store";

const incidentLabels: Record<string, string> = {
  physical: "Physical violence",
  sexual: "Sexual violence",
  emotional: "Emotional / psychological",
  economic: "Economic abuse",
  "child-protection": "Child protection",
  other: "Other",
};

export default function DashboardOverviewPage() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [queries, setQueries] = useState<StoredQuery[]>([]);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([getDashboardStats(), listQueries()])
      .then(([nextStats, nextQueries]) => {
        if (!active) return;
        setStats(nextStats);
        setQueries(nextQueries.slice(0, 4));
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : "Unable to load dashboard data.");
      });
    return () => {
      active = false;
    };
  }, []);

  if (!stats) {
    return (
      <>
        <Topbar title="Overview" subtitle={error || "Loading the latest activity..."} />
        <div className="container-page py-8">
          {error ? (
            <p className="rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
              {error}
            </p>
          ) : (
            <div className="h-40 animate-pulse rounded-2xl bg-ink/5" />
          )}
        </div>
      </>
    );
  }

  const maxIncident = Math.max(...stats.incidentTypeBreakdown.map((item) => item.count), 1);

  return (
    <>
      <Topbar
        title="Overview"
        subtitle="Everything happening across Safe Path, live from submitted reports."
      />

      <div className="container-page space-y-6 py-8">
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 xl:grid-cols-6">
          <StatCard label="Total cases" value={stats.totalCases} icon={FolderClock} href="/dashboard/cases" />
          <StatCard label="Open cases" value={stats.openCases} icon={ArrowUpRight} href="/dashboard/cases?status=open" />
          <StatCard
            label="Immediate danger"
            value={stats.urgentCases}
            icon={AlertTriangle}
            tone="alert"
            href="/dashboard/cases?urgency=immediate"
            hint="Needs attention now"
          />
          <StatCard
            label="Resolved this week"
            value={stats.resolvedThisWeek}
            icon={CheckCircle2}
            tone="teal"
            href="/dashboard/cases?status=resolved"
          />
          <StatCard
            label="Unassigned"
            value={stats.unassignedCount}
            icon={UserX}
            tone="gold"
            href="/dashboard/cases?assigned=unassigned"
          />
          <StatCard label="Open queries" value={stats.openQueries} icon={MessageSquareText} href="/dashboard/queries" />
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="rounded-[22px] border border-ink/8 bg-white p-6 lg:col-span-2">
            <p className="text-[13px] font-semibold text-midnight">Case status</p>
            <p className="mt-0.5 text-[12px] text-ink/40">Where every case currently stands</p>
            <div className="mt-6">
              <DonutChart data={stats.stageBreakdown} total={stats.totalCases} />
            </div>
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6 lg:col-span-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[13px] font-semibold text-midnight">Submissions, last 7 days</p>
                <p className="mt-0.5 text-[12px] text-ink/40">New reports filed per day</p>
              </div>
              <span className="rounded-full bg-dawn-gold/15 px-2.5 py-1 text-[11px] font-semibold text-[#a3661f]">
                {stats.trend.reduce((total, item) => total + item.count, 0)} this week
              </span>
            </div>
            <div className="mt-4">
              <TrendChart data={stats.trend} />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 lg:grid-cols-5">
          <div className="rounded-[22px] border border-ink/8 bg-white p-6 lg:col-span-2">
            <p className="text-[13px] font-semibold text-midnight">Incident types reported</p>
            <p className="mt-0.5 text-[12px] text-ink/40">Across all cases on file</p>
            <div className="mt-5 space-y-3.5">
              {stats.incidentTypeBreakdown.length === 0 && (
                <p className="text-[12.5px] text-ink/35">No cases reported yet.</p>
              )}
              {stats.incidentTypeBreakdown.map((item) => (
                <div key={item.type}>
                  <div className="mb-1.5 flex items-center justify-between text-[12.5px]">
                    <span className="text-ink/60">{incidentLabels[item.type] ?? item.type}</span>
                    <span className="font-semibold text-midnight">{item.count}</span>
                  </div>
                  <div className="h-1.5 overflow-hidden rounded-full bg-ink/6">
                    <div
                      className="h-full rounded-full bg-dawn-coral transition-all duration-500"
                      style={{ width: `${(item.count / maxIncident) * 100}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="rounded-[22px] border border-ink/8 bg-white p-6 lg:col-span-3">
            <div className="flex items-center justify-between">
              <p className="text-[13px] font-semibold text-midnight">Recent queries</p>
              <Link href="/dashboard/queries" className="text-[12px] font-semibold text-dawn-coral">
                View all
              </Link>
            </div>
            <div className="mt-4 divide-y divide-ink/6">
              {queries.length === 0 && (
                <p className="py-6 text-center text-[12.5px] text-ink/35">No inquiries yet.</p>
              )}
              {queries.map((query) => (
                <div key={query.id} className="flex items-center justify-between gap-3 py-3">
                  <div className="min-w-0">
                    <p className="truncate text-[13px] font-medium text-midnight">{query.name}</p>
                    <p className="truncate text-[12px] text-ink/40">{query.message}</p>
                  </div>
                  <QueryStatusBadge status={query.status} />
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="rounded-[22px] border border-ink/8 bg-white p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-[13px] font-semibold text-midnight">Recent cases</p>
              <p className="mt-0.5 text-[12px] text-ink/40">Most recently submitted reports</p>
            </div>
            <Link href="/dashboard/cases" className="text-[12px] font-semibold text-dawn-coral">
              View all cases
            </Link>
          </div>
          <div className="mt-4">
            <CasesTable cases={stats.recentCases} />
          </div>
        </div>
      </div>
    </>
  );
}
