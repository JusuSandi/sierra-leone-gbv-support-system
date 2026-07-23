"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Database,
  FolderClock,
  HeartHandshake,
  LayoutGrid,
  MessageSquareText,
  Settings,
  ShieldHalf,
  Users,
} from "lucide-react";
import { getCurrentUser } from "@/lib/officers";
import type { SessionUser } from "@/types";

const links = [
  { href: "/dashboard", label: "Overview", icon: LayoutGrid, exact: true },
  { href: "/dashboard/cases", label: "Cases", icon: FolderClock },
  { href: "/dashboard/queries", label: "Queries", icon: MessageSquareText },
  { href: "/dashboard/officers", label: "Officers", icon: Users, adminOnly: true },
  { href: "/dashboard/services", label: "Services", icon: HeartHandshake },
  { href: "/dashboard/settings", label: "Settings", icon: Settings },
];

export function Sidebar() {
  const pathname = usePathname();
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

  const visibleLinks = useMemo(
    () =>
      links.filter(
        (link) => !link.adminOnly || user?.role === "superadmin" || user?.role === "admin",
      ),
    [user?.role],
  );

  return (
    <>
      <aside className="fixed inset-y-0 left-0 z-30 hidden w-[248px] flex-col border-r border-white/8 bg-midnight-deep lg:flex">
        <div className="flex items-center gap-2.5 px-6 py-6">
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-dawn-gold text-midnight-deep">
            <ShieldHalf size={16} strokeWidth={2.5} />
          </span>
          <div>
            <p className="font-display text-[18px] font-semibold leading-tight text-mist">Safe Path</p>
            <p className="text-[10.5px] font-medium uppercase tracking-[0.16em] text-mist/40">
              Officer console
            </p>
          </div>
        </div>

        <nav className="mt-2 flex flex-1 flex-col gap-1 px-3">
          {visibleLinks.map((link) => {
            const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className={`group flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-[13.5px] font-medium transition-colors ${
                  active
                    ? "bg-white/10 text-mist"
                    : "text-mist/55 hover:bg-white/5 hover:text-mist/85"
                }`}
              >
                <Icon size={17} strokeWidth={active ? 2.4 : 2} />
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="mx-3 mb-5 rounded-xl border border-white/8 bg-white/5 px-3.5 py-3">
          <div className="flex items-center gap-2 text-[11.5px] font-semibold text-mist/70">
            <Database size={13} className="text-dawn-gold" />
            MongoDB live
          </div>
          <p className="mt-1.5 text-[11px] leading-relaxed text-mist/40">
            Reports, tracking IDs, officers, queries, notes, and status updates are stored in MongoDB.
          </p>
        </div>
      </aside>

      <nav className="fixed inset-x-0 bottom-0 z-40 border-t border-white/10 bg-midnight-deep/95 px-2 py-2 backdrop-blur-md lg:hidden">
        <div className="mx-auto flex max-w-190 gap-1 overflow-x-auto">
          {visibleLinks.map((link) => {
            const active = link.exact ? pathname === link.href : pathname.startsWith(link.href);
            const Icon = link.icon;
            return (
              <Link
                key={link.href}
                href={link.href}
                prefetch={false}
                className={`flex min-w-[72px] flex-1 flex-col items-center justify-center gap-1 rounded-xl px-1.5 py-2 text-[10.5px] font-medium transition-colors ${
                  active ? "bg-white/10 text-mist" : "text-mist/55 hover:bg-white/5 hover:text-mist/85"
                }`}
              >
                <Icon size={17} strokeWidth={active ? 2.4 : 2} />
                <span className="max-w-full truncate">{link.label}</span>
              </Link>
            );
          })}
        </div>
      </nav>
    </>
  );
}
