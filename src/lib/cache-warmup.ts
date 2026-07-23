import { connectToDatabase } from "@/lib/mongodb";
import { getActiveServices } from "@/lib/service-directory-server";
import { serializeQuery, serializeSystemSettings, serializeUser } from "@/lib/serializers";
import { setServerCache } from "@/lib/server-cache";
import { getOrCreateSystemSettings } from "@/lib/system-settings-server";
import ContactQuery from "@/models/ContactQuery";
import User from "@/models/User";

export async function warmCommonCaches() {
  await connectToDatabase();

  await Promise.allSettled([
    User.find({ status: "active" })
      .sort({ role: 1, name: 1 })
      .lean()
      .then((users) => setServerCache("api:users:active", { users: users.map(serializeUser) })),
    ContactQuery.find()
      .sort({ submittedAt: -1 })
      .limit(500)
      .lean()
      .then((queries) => setServerCache("api:queries:all", { queries: queries.map(serializeQuery) })),
    getOrCreateSystemSettings().then((settings) =>
      setServerCache("api:settings", { settings: serializeSystemSettings(settings) }),
    ),
    getActiveServices().then((services) => setServerCache("api:services:active", { services })),
  ]);
}
