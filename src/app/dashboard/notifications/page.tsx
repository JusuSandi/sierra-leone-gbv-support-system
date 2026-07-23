"use client";

import { useState } from "react";
import {
  Bell,
  CheckCheck,
  Trash2,
  RefreshCcw,
  MailOpen,
  AlertCircle,
} from "lucide-react";
import { Topbar } from "@/components/dashboard/Topbar";
import { useNotifications, type NotificationItem } from "@/hooks/useNotifications";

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

export default function NotificationsPage() {
  const {
    notifications,
    unreadCount,
    loading,
    error,
    markAllAsRead,
    markAsRead,
    deleteNotification,
    deleteAllRead,
    deleteAll,
    refresh,
  } = useNotifications();

  const [filter, setFilter] = useState<"all" | "unread" | "read">("all");
  const [actionLoading, setActionLoading] = useState<string | null>(null);

  const filtered = notifications.filter((n: NotificationItem) => {
    if (filter === "unread") return !n.readAt;
    if (filter === "read") return !!n.readAt;
    return true;
  });

  const handleMarkAsRead = async (id: string) => {
    setActionLoading(id);
    try {
      await markAsRead(id);
    } finally {
      setActionLoading(null);
    }
  };

  const handleMarkAllRead = async () => {
    setActionLoading("all");
    try {
      await markAllAsRead();
    } finally {
      setActionLoading(null);
    }
  };

  const handleDelete = async (id: string) => {
    setActionLoading(id);
    try {
      await deleteNotification(id);
    } finally {
      setActionLoading(null);
    }
  };

  return (
    <>
      <Topbar
        title="Notifications"
        subtitle={loading ? "Loading..." : `${unreadCount} unread of ${notifications.length}`}
      />

      <div className="container-page space-y-5 py-8">
        {error && (
          <div className="flex items-center gap-2 rounded-xl border border-alert/20 bg-alert/8 px-4 py-3 text-[13px] text-alert">
            <AlertCircle size={14} />
            {error}
          </div>
        )}

        {/* Controls */}
        <div className="flex flex-col gap-3 rounded-[22px] border border-ink/8 bg-white p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {(["all", "unread", "read"] as const).map((f) => (
              <button
                key={f}
                type="button"
                onClick={() => setFilter(f)}
                className={`rounded-full border px-3 py-1.5 text-[12px] font-medium capitalize transition-colors ${
                  filter === f
                    ? "border-midnight bg-midnight text-mist"
                    : "border-ink/12 bg-white text-ink/55 hover:border-ink/25"
                }`}
              >
                {f}
                {f === "unread" && unreadCount > 0 && (
                  <span className="ml-1 inline-flex h-4 min-w-[16px] items-center justify-center rounded-full bg-dawn-coral px-1 text-[9px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={refresh}
              disabled={loading}
              className="flex h-8 w-8 items-center justify-center rounded-full border border-ink/10 bg-white text-ink/45 transition-colors hover:text-midnight disabled:opacity-45"
              title="Refresh"
            >
              <RefreshCcw size={14} className={loading ? "animate-spin" : ""} />
            </button>

            {unreadCount > 0 && (
              <button
                type="button"
                onClick={handleMarkAllRead}
                disabled={actionLoading === "all"}
                className="flex items-center gap-1.5 rounded-full border border-ink/10 bg-white px-3 py-1.5 text-[12px] font-medium text-ink/55 transition-colors hover:border-ink/25 hover:text-midnight disabled:opacity-45"
              >
                <CheckCheck size={12} />
                Mark all read
              </button>
            )}

            {notifications.some((n: NotificationItem) => n.readAt) && (
              <button
                type="button"
                onClick={deleteAllRead}
                disabled={actionLoading === "all"}
                className="flex items-center gap-1.5 rounded-full border border-alert/15 bg-alert/5 px-3 py-1.5 text-[12px] font-medium text-alert transition-colors hover:border-alert/30 disabled:opacity-45"
              >
                <Trash2 size={12} />
                Delete read
              </button>
            )}

            {notifications.length > 0 && (
              <button
                type="button"
                onClick={deleteAll}
                disabled={actionLoading === "all"}
                className="flex items-center gap-1.5 rounded-full border border-alert/15 bg-alert/5 px-3 py-1.5 text-[12px] font-medium text-alert transition-colors hover:border-alert/30 disabled:opacity-45"
              >
                <Trash2 size={12} />
                Delete all
              </button>
            )}
          </div>
        </div>

        {/* Notifications list */}
        <div className="rounded-[22px] border border-ink/8 bg-white">
          {loading ? (
            <div className="space-y-0 p-6">
              {[1, 2, 3].map((i) => (
                <div key={i} className="h-20 animate-pulse rounded-xl bg-ink/5" />
              ))}
            </div>
          ) : filtered.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-16 text-center">
              <Bell size={32} className="text-ink/15" />
              <p className="mt-3 text-[14px] font-medium text-ink/50">
                {filter === "all"
                  ? "No notifications yet"
                  : filter === "unread"
                    ? "No unread notifications"
                    : "No read notifications"}
              </p>
              <p className="mt-1 max-w-64 text-[12.5px] text-ink/35">
                {filter === "all"
                  ? "New notifications will appear here when there are updates."
                  : "Try switching to a different filter."}
              </p>
            </div>
          ) : (
            <div className="divide-y divide-ink/6">
              {filtered.map((notification: NotificationItem) => {
                const isUnread = !notification.readAt;
                const isLoading = actionLoading === notification._id;

                return (
                  <div
                    key={notification._id}
                    className={`relative flex gap-4 px-5 py-4 transition-colors ${
                      isUnread ? "bg-dawn-gold/[0.03]" : ""
                    }`}
                  >
                    {isUnread && (
                      <span className="absolute left-2 top-1/2 h-2 w-2 -translate-y-1/2 rounded-full bg-dawn-gold" />
                    )}

                    <div className="min-w-0 flex-1">
                      <div className="flex items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p
                            className={`text-[13.5px] ${
                              isUnread
                                ? "font-semibold text-midnight"
                                : "font-medium text-ink/65"
                            }`}
                          >
                            {notification.title}
                          </p>
                          <p className="mt-0.5 text-[12.5px] text-ink/45 line-clamp-2">
                            {notification.body}
                          </p>
                        </div>
                        <span className="shrink-0 text-[11px] text-ink/35">
                          {timeAgo(notification.createdAt)}
                        </span>
                      </div>

                      <div className="mt-2 flex items-center gap-2">
                        {notification.href && (
                          <a
                            href={notification.href}
                            className="text-[11.5px] font-medium text-dawn-gold hover:underline"
                          >
                            View details →
                          </a>
                        )}

                        <div className="ml-auto flex items-center gap-1.5">
                          {isUnread && (
                            <button
                              type="button"
                              onClick={() => handleMarkAsRead(notification._id)}
                              disabled={isLoading}
                              className="flex items-center gap-1 rounded-full border border-ink/10 bg-white px-2.5 py-1 text-[11px] font-medium text-ink/50 transition-colors hover:border-ink/25 hover:text-midnight disabled:opacity-45"
                              title="Mark as read"
                            >
                              <MailOpen size={10} />
                              Mark read
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => handleDelete(notification._id)}
                            disabled={isLoading}
                            className="flex items-center gap-1 rounded-full border border-alert/10 bg-white px-2.5 py-1 text-[11px] font-medium text-alert/60 transition-colors hover:border-alert/25 hover:text-alert disabled:opacity-45"
                            title="Delete"
                          >
                            <Trash2 size={10} />
                            Delete
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Summary */}
        {!loading && notifications.length > 0 && (
          <p className="text-center text-[12px] text-ink/35">
            Showing {filtered.length} of {notifications.length} notifications
          </p>
        )}
      </div>
    </>
  );
}