"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, LogOut, Search } from "lucide-react";
import { LanguageToggle } from "@/components/language/LanguageToggle";
import { getCurrentUser, logoutOfficer, roleLabels } from "@/lib/officers";
import { useNotifications } from "@/hooks/useNotifications";
import type { SessionUser } from "@/types";
import { OfficerAvatar } from "./Badges";
import { NotificationPanel } from "./NotificationPanel";

export function Topbar({ title, subtitle }: { title: string; subtitle?: string }) {
  const router = useRouter();
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);
  const [panelOpen, setPanelOpen] = useState(false);

  const {
    notifications,
    unreadCount,
    loading: notificationsLoading,
    error: notificationsError,
    markAllAsRead,
    markAsRead,
    deleteNotification,
  } = useNotifications();

  useEffect(() => {
    let active = true;
    getCurrentUser().then((current) => {
      if (active) setUser(current);
    });
    return () => {
      active = false;
    };
  }, []);

  const handleLogout = async () => {
    setLoggingOut(true);
    await logoutOfficer();
    router.push("/login");
    router.refresh();
  };

  return (
    <header className="sticky top-0 z-20 flex items-center justify-between gap-3 border-b border-ink/8 bg-mist/85 px-4 py-4 backdrop-blur-md sm:gap-4 sm:px-8">
      <div className="min-w-0 flex-1">
        <h1 className="truncate font-display text-[19px] font-semibold text-midnight sm:text-[21px]">
          {title}
        </h1>
        {subtitle && <p className="mt-0.5 text-[12.5px] text-ink/45">{subtitle}</p>}
      </div>

      <div className="flex shrink-0 items-center gap-2 sm:gap-3">
        <div className="relative hidden items-center sm:flex">
          <Search size={15} className="pointer-events-none absolute left-3 text-ink/35" />
          <input
            placeholder="Search by code or region"
            className="w-[220px] rounded-full border border-ink/10 bg-white py-2.5 pl-9 pr-4 text-[13px] text-midnight placeholder:text-ink/35 focus:border-dawn-gold focus:outline-none"
          />
        </div>

        <LanguageToggle tone="light" />

        <div className="relative">
          <button
            type="button"
            onClick={() => setPanelOpen((prev) => !prev)}
            className="relative flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/55 transition-colors hover:text-midnight"
            aria-label="Notifications"
          >
            <Bell size={15} />
            {unreadCount > 0 && (
              <span className="absolute -right-0.5 -top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-dawn-coral px-1 text-[9px] font-bold text-white">
                {unreadCount > 99 ? "99+" : unreadCount}
              </span>
            )}
          </button>
          {panelOpen && (
            <NotificationPanel
              notifications={notifications}
              unreadCount={unreadCount}
              loading={notificationsLoading}
              error={notificationsError}
              onMarkAllAsRead={markAllAsRead}
              onMarkAsRead={markAsRead}
              onDelete={deleteNotification}
              onClose={() => setPanelOpen(false)}
            />
          )}
        </div>

        {user && (
          <div className="flex items-center gap-2 rounded-full border border-ink/10 bg-white py-1.5 pl-1.5 pr-2.5">
            <OfficerAvatar initials={user.initials} color={user.color} size={28} />
            <span className="hidden text-left sm:block">
              <span className="block text-[12.5px] font-semibold leading-tight text-midnight">
                {user.name}
              </span>
              <span className="block text-[10.5px] capitalize leading-tight text-ink/40">
                {roleLabels[user.role]}
              </span>
            </span>
          </div>
        )}

        <button
          type="button"
          onClick={handleLogout}
          disabled={loggingOut}
          className="flex h-9 w-9 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/55 transition-colors hover:text-alert disabled:opacity-45"
          aria-label="Log out"
        >
          <LogOut size={15} />
        </button>
      </div>
    </header>
  );
}
