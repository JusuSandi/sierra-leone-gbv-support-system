import { getDashboardStatsPayload } from "@/lib/dashboard-stats-server";
import { connectToDatabase } from "@/lib/mongodb";
import { getActiveServices } from "@/lib/service-directory-server";
import { serializeQuery, serializeReferral, serializeReport, serializeSystemSettings, serializeUser } from "@/lib/serializers";
import { setServerCache } from "@/lib/server-cache";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import ContactQuery from "@/models/ContactQuery";
import Referral from "@/models/Referral";
import Report from "@/models/Report";
import User from "@/models/User";

export async function warmCommonCaches() {
  await connectToDatabase();

  await Promise.allSettled([
    getDashboardStatsPayload(),
    User.find({ status: "active" })
      .sort({ role: 1, name: 1 })
      .lean()
      .then((users) => setServerCache("api:users:active", { users: users.map(serializeUser) })),
    Report.find({})
      .populate("assignedOfficer")
      .sort({ submittedAt: -1 })
      .limit(500)
      .lean()
      .then((reports) => setServerCache("api:reports:", { cases: reports.map(serializeReport) })),
    ContactQuery.find()
      .sort({ submittedAt: -1 })
      .limit(500)
      .lean()
      .then((queries) => setServerCache("api:queries:all", { queries: queries.map(serializeQuery) })),
    Referral.find({})
      .populate("report", "trackingCode")
      .populate("createdBy", "name")
      .sort({ createdAt: -1 })
      .limit(200)
      .lean()
      .then((referrals) =>
        setServerCache("api:referrals:", { referrals: referrals.map(serializeReferral) }),
      ),
    getOrCreateSystemSettings().then((settings) =>
      setServerCache("api:settings", { settings: serializeSystemSettings(settings) }),
    ),
    getActiveServices().then((services) => setServerCache("api:services:active", { services })),
  ]);
}
