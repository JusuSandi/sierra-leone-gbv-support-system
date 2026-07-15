"use client";

import { useEffect, useState } from "react";
import { Database, Lock, ShieldCheck } from "lucide-react";
import { OfficerAvatar } from "@/components/dashboard/Badges";
import { Topbar } from "@/components/dashboard/Topbar";
import { getCurrentUser, roleLabels, type SessionUser } from "@/lib/officers";

export default function DashboardSettingsPage() {
  const [user, setUser] = useState<SessionUser | null>(null);

  useEffect(() => {
    let active = true;
    getCurrentUser().then((current) => {
      if (active) setUser(current);
    });
    return () => {
      active = false;
    };
  }, []);

  return (
    <>
      <Topbar title="Settings" subtitle="Your profile and dashboard data source" />

      <div className="container-page max-w-[720px] space-y-5 py-8">
        <div className="rounded-[22px] border border-ink/8 bg-white p-6">
          <p className="text-[13px] font-semibold text-midnight">Profile</p>
          {user ? (
            <div className="mt-4 flex items-center gap-3">
              <OfficerAvatar initials={user.initials} color={user.color} size={48} />
              <div>
                <p className="text-[15px] font-semibold text-midnight">{user.name}</p>
                <p className="text-[12.5px] text-ink/45">
                  {roleLabels[user.role]} - {user.email}
                </p>
              </div>
            </div>
          ) : (
            <div className="mt-4 h-14 animate-pulse rounded-xl bg-ink/5" />
          )}
          <div className="mt-5 flex items-start gap-2.5 rounded-xl bg-mist p-3.5 text-[12.5px] leading-relaxed text-ink/55">
            <Lock size={14} className="mt-0.5 shrink-0 text-ink/35" />
            Dashboard access is protected by a signed HTTP-only session cookie. Case manager
            accounts are created by the central admin.
          </div>
        </div>

        <div className="rounded-[22px] border border-ink/8 bg-white p-6">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
            <Database size={15} className="text-dawn-gold" /> Data source
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink/55">
            Reports, tracking IDs, case status updates, case notes, officer accounts, and contact
            queries now read from and write to MongoDB using the connection in your .env.local file.
          </p>
          <div className="mt-4 flex items-center gap-2 rounded-xl border border-safe-teal/30 bg-safe-teal/10 px-3.5 py-2.5 text-[12.5px] font-medium text-safe-teal-deep">
            <span className="h-2 w-2 rounded-full bg-safe-teal" />
            Status: MongoDB live data mode
          </div>
        </div>

        <div className="rounded-[22px] border border-dawn-gold/25 bg-white p-6">
          <p className="flex items-center gap-2 text-[13px] font-semibold text-midnight">
            <ShieldCheck size={15} className="text-[#a3661f]" /> Default central admin
          </p>
          <p className="mt-2 text-[12.5px] leading-relaxed text-ink/55">
            The system bootstraps Jusu Sandi at jusu.sandi@gmail.com as the super admin when the
            auth route is first used and the account does not already exist.
          </p>
        </div>
      </div>
    </>
  );
}
