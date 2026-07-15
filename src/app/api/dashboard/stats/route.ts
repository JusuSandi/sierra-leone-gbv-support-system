import { NextResponse, type NextRequest } from "next/server";
import { requireSession } from "@/lib/auth";
import { connectToDatabase } from "@/lib/mongodb";
import { serializeReport } from "@/lib/serializers";
import ContactQuery from "@/models/ContactQuery";
import Report from "@/models/Report";
import type { CaseStage } from "@/types";

export const runtime = "nodejs";

const stageOrder: CaseStage[] = ["received", "in-review", "in-progress", "resolved"];

function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

export async function GET(request: NextRequest) {
  const { response } = await requireSession(request);
  if (response) return response;

  await connectToDatabase();

  const [reports, queries] = await Promise.all([
    Report.find().populate("assignedOfficer").sort({ submittedAt: -1 }).limit(1000),
    ContactQuery.find().sort({ submittedAt: -1 }).limit(1000),
  ]);

  const cases = reports.map(serializeReport);
  const totalCases = cases.length;
  const resolvedCases = cases.filter((c) => c.stage === "resolved").length;
  const openCases = totalCases - resolvedCases;
  const urgentCases = cases.filter((c) => c.report.urgency === "immediate" && c.stage !== "resolved").length;
  const unassignedCount = cases.filter((c) => !c.assignedOfficerId).length;
  const weekAgo = daysAgo(7);
  const resolvedThisWeek = cases.filter(
    (c) => c.stage === "resolved" && new Date(c.updatedAt) >= weekAgo,
  ).length;

  const stageBreakdown = stageOrder.map((stage) => {
    const count = cases.filter((c) => c.stage === stage).length;
    return { stage, count, pct: totalCases ? Math.round((count / totalCases) * 100) : 0 };
  });

  const typeCounts = new Map<string, number>();
  for (const c of cases) {
    for (const type of c.report.incidentTypes) {
      typeCounts.set(type, (typeCounts.get(type) ?? 0) + 1);
    }
  }

  const incidentTypeBreakdown = [...typeCounts.entries()]
    .map(([type, count]) => ({ type, count }))
    .sort((a, b) => b.count - a.count);

  const trend = Array.from({ length: 7 }).map((_, i) => {
    const dayStart = daysAgo(6 - i);
    const dayEnd = new Date(dayStart);
    dayEnd.setDate(dayEnd.getDate() + 1);
    const count = cases.filter((c) => {
      const time = new Date(c.submittedAt);
      return time >= dayStart && time < dayEnd;
    }).length;

    return {
      label: dayStart.toLocaleDateString(undefined, { weekday: "short" }),
      count,
    };
  });

  return NextResponse.json({
    stats: {
      totalCases,
      openCases,
      urgentCases,
      resolvedCases,
      resolvedThisWeek,
      totalQueries: queries.length,
      openQueries: queries.filter((q) => q.status !== "resolved").length,
      stageBreakdown,
      incidentTypeBreakdown,
      trend,
      recentCases: cases.slice(0, 6),
      unassignedCount,
    },
  });
}
