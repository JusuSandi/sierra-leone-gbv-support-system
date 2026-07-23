import { connectToDatabase } from "@/lib/mongodb";
import { serializeQuery, serializeReport } from "@/lib/serializers";
import { getOrSetServerCache } from "@/lib/server-cache";
import { assignedCaseQuery } from "@/lib/case-access";
import ContactQuery from "@/models/ContactQuery";
import Report from "@/models/Report";
import type { CaseStage, DashboardStats, SessionUser } from "@/types";

const stageOrder: CaseStage[] = ["received", "in-review", "in-progress", "resolved"];
function daysAgo(n: number) {
  const d = new Date();
  d.setDate(d.getDate() - n);
  d.setHours(0, 0, 0, 0);
  return d;
}

async function buildDashboardStats(user: SessionUser): Promise<{ stats: DashboardStats }> {
  await connectToDatabase();

  const weekAgo = daysAgo(7);
  const trendStart = daysAgo(6);
  const caseFilter: Record<string, any> = assignedCaseQuery(user);

  const [
    totalCases,
    resolvedCases,
    urgentCases,
    unassignedCount,
    resolvedThisWeek,
    totalQueries,
    openQueries,
    stageCounts,
    incidentTypeCounts,
    trendCounts,
    recentReports,
    recentQueries,
  ] = await Promise.all([
    Report.countDocuments(caseFilter),
    Report.countDocuments({ ...caseFilter, stage: "resolved" }),
    Report.countDocuments({ ...caseFilter, "report.urgency": "immediate", stage: { $ne: "resolved" } }),
    user.role === "case-manager" ? Promise.resolve(0) : Report.countDocuments({ assignedOfficer: null }),
    Report.countDocuments({ ...caseFilter, stage: "resolved", updatedAt: { $gte: weekAgo } }),
    ContactQuery.countDocuments(),
    ContactQuery.countDocuments({ status: { $ne: "resolved" } }),
    Report.aggregate<{ _id: CaseStage; count: number }>([
      { $match: caseFilter },
      { $group: { _id: "$stage", count: { $sum: 1 } } },
    ]),
    Report.aggregate<{ _id: string; count: number }>([
      { $match: caseFilter },
      { $unwind: "$report.incidentTypes" },
      { $group: { _id: "$report.incidentTypes", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]),
    Report.aggregate<{ _id: string; count: number }>([
      { $match: { ...caseFilter, submittedAt: { $gte: trendStart } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$submittedAt" } },
          count: { $sum: 1 },
        },
      },
    ]),
    Report.find(caseFilter).populate("assignedOfficer").sort({ submittedAt: -1 }).limit(6).lean(),
    ContactQuery.find().sort({ submittedAt: -1 }).limit(4).lean(),
  ]);

  const openCases = totalCases - resolvedCases;
  const stageCountMap = new Map(stageCounts.map((item) => [item._id, item.count]));
  const trendCountMap = new Map(trendCounts.map((item) => [item._id, item.count]));

  const stageBreakdown = stageOrder.map((stage) => {
    const count = stageCountMap.get(stage) ?? 0;
    return { stage, count, pct: totalCases ? Math.round((count / totalCases) * 100) : 0 };
  });

  const incidentTypeBreakdown = incidentTypeCounts.map((item) => ({
    type: item._id,
    count: item.count,
  }));

  const trend = Array.from({ length: 7 }).map((_, i) => {
    const dayStart = daysAgo(6 - i);
    const key = dayStart.toISOString().slice(0, 10);
    return {
      label: dayStart.toLocaleDateString(undefined, { weekday: "short" }),
      count: trendCountMap.get(key) ?? 0,
    };
  });

  return {
    stats: {
      totalCases,
      openCases,
      urgentCases,
      resolvedCases,
      resolvedThisWeek,
      totalQueries,
      openQueries,
      stageBreakdown,
      incidentTypeBreakdown,
      trend,
      recentCases: recentReports.map(serializeReport),
      recentQueries: recentQueries.map(serializeQuery),
      unassignedCount,
    },
  };
}

export function getDashboardStatsPayload(user: SessionUser) {
  return getOrSetServerCache(`api:dashboard-stats:${user.role}:${user.id}`, () =>
    buildDashboardStats(user),
  );
}
