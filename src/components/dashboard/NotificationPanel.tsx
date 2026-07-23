"use client";

import { useEffect, useRef } from "react";
import Link from "next/link";
import { Check, CheckCheck, Clock, ExternalLink, Loader2, Trash2, X } from "lucide-react";
import type { NotificationItem } from "@/hooks/useNotifications";

function timeAgo(dateStr: string): string {
  const now = Date.now();
  const then = new Date(dateStr).getTime();
  const diffMs = now - then;
  const seconds = Math.floor(diffMs / 1000);
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days < 7) return `${days}d ago`;
  const weeks = Math.floor(days / 7);
  if (weeks < 4) return `${weeks}w ago`;
  return new Date(dateStr).toLocaleDateString();
}

interface NotificationPanelProps {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  error: string | null;
  onMarkAllAsRead: () => void;
  onMarkAsRead?: (id: string) => void;
  onDelete?: (id: string) => void;
  onClose: () => void;
}

export function NotificationPanel({
  notifications,
  unreadCount,
  loading,
  error,
  onMarkAllAsRead,
  onMarkAsRead,
  onDelete,
  onClose,
}: NotificationPanelProps) {
  const panelRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    function handleClick(e: MouseEvent) {
      if (panelRef.current && !panelRef.current.contains(e.target as Node)) {
        onClose();
      }
    }
    function handleEscape(e: KeyboardEvent) {
      if (e.key === "Escape") onClose();
    }
    document.addEventListener("mousedown", handleClick);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleClick);
      document.removeEventListener("keydown", handleEscape);
    };
  }, [onClose]);

  return (
    <div
      ref={panelRef}
      className="absolute right-0 top-full z-50 mt-2 w-[380px] max-h-[480px] overflow-hidden rounded-2xl border border-ink/10 bg-white shadow-xl shadow-ink/8"
    >
      {/* Header */}
      <div className="flex items-center justify-between border-b border-ink/8 px-5 py-3.5">
        <div className="flex items-center gap-2">
          <h3 className="text-[14.5px] font-semibold text-midnight">Notifications</h3>
          {unreadCount > 0 && (
            <span className="flex h-5 min-w-[20px] items-center justify-center rounded-full bg-dawn-coral px-1.5 text-[10.5px] font-bold text-white">
              {unreadCount > 99 ? "99+" : unreadCount}
            </span>
          )}
        </div>
        <div className="flex items-center gap-1.5">
          {unreadCount > 0 && (
            <button
              type="button"
              onClick={onMarkAllAsRead}
              className="flex items-center gap-1 rounded-lg px-2.5 py-1.5 text-[12px] font-medium text-safe-teal transition-colors hover:bg-safe-teal/8"
              title="Mark all as read"
            >
              <CheckCheck size={13} />
              <span className="hidden sm:inline">Mark all read</span>
            </button>
          )}
          <button
            type="button"
            onClick={onClose}
            className="flex h-7 w-7 items-center justify-center rounded-lg text-ink/40 transition-colors hover:bg-ink/5 hover:text-ink/70"
            aria-label="Close notifications"
          >
            <X size={15} />
          </button>
        </div>
      </div>

      {/* Body */}
      <div className="overflow-y-auto" style={{ maxHeight: "400px" }}>
        {loading && notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-ink/40">
            <Loader2 size={22} className="mb-2 animate-spin" />
            <p className="text-[13px]">Loading notifications…</p>
          </div>
        ) : error ? (
          <div className="flex flex-col items-center justify-center py-12 text-ink/40">
            <p className="text-[13px] text-alert">Failed to load notifications</p>
            <p className="mt-1 text-[12px]">{error}</p>
          </div>
        ) : notifications.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-12 text-ink/35">
            <Check size={28} className="mb-2 text-safe-teal/60" />
            <p className="text-[13.5px] font-medium">All caught up!</p>
            <p className="mt-0.5 text-[12px]">No notifications yet.</p>
          </div>
        ) : (
          <ul className="divide-y divide-ink/5">
            {notifications.map((n) => (
              <li key={n._id}>
                {n.href ? (
                      <Link
                        href={n.href}
                        onClick={() => {
                          if (!n.readAt && onMarkAsRead) onMarkAsRead(n._id);
                          onClose();
                        }}
                    className={`flex gap-3 px-5 py-3.5 transition-colors hover:bg-mist/60 ${
                      !n.readAt ? "bg-dawn-gold/5" : ""
                    }`}
                  >
                    <NotificationContent
                      notification={n}
                      onMarkAsRead={onMarkAsRead}
                      onDelete={onDelete}
                    />
                  </Link>
                ) : (
                  <div
                    className={`flex gap-3 px-5 py-3.5 ${
                      !n.readAt ? "bg-dawn-gold/5" : ""
                    }`}
                    onClick={() => {
                      if (!n.readAt && onMarkAsRead) onMarkAsRead(n._id);
                    }}
                    role="button"
                    tabIndex={0}
                  >
                    <NotificationContent
                      notification={n}
                      onMarkAsRead={onMarkAsRead}
                      onDelete={onDelete}
                    />
                  </div>
                )}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function NotificationContent({
  notification,
  onMarkAsRead,
  onDelete,
}: {
  notification: NotificationItem;
  onMarkAsRead?: (id: string) => void;
  onDelete?: (id: string) => void;
}) {
  const isUnread = !notification.readAt;
  return (
    <>
      {/* Indicator dot */}
      <div className="pt-1.5">
        <span
          className={`block h-2 w-2 rounded-full ${
            isUnread ? "bg-dawn-gold" : "bg-ink/12"
          }`}
        />
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-2">
          <p
            className={`text-[13px] leading-snug ${
              isUnread ? "font-semibold text-midnight" : "font-medium text-ink/70"
            }`}
          >
            {notification.title}
          </p>
          <div className="flex shrink-0 items-center gap-1">
            {notification.href && (
              <ExternalLink size={11} className="text-ink/25" />
            )}
            {isUnread && onMarkAsRead && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onMarkAsRead(notification._id);
                }}
                className="flex h-5 w-5 items-center justify-center rounded text-ink/20 transition-colors hover:bg-safe-teal/10 hover:text-safe-teal-deep"
                title="Mark as read"
                aria-label="Mark as read"
              >
                <Check size={11} />
              </button>
            )}
            {onDelete && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  onDelete(notification._id);
                }}
                className="flex h-5 w-5 items-center justify-center rounded text-ink/20 transition-colors hover:bg-alert/10 hover:text-alert"
                title="Delete notification"
                aria-label="Delete notification"
              >
                <Trash2 size={10} />
              </button>
            )}
          </div>
        </div>
        <p className="mt-0.5 line-clamp-2 text-[12px] leading-relaxed text-ink/50">
          {notification.body}
        </p>
        <div className="mt-1.5 flex items-center gap-1 text-[11px] text-ink/35">
          <Clock size={10} />
          <span>{timeAgo(notification.createdAt)}</span>
        </div>
      </div>
    </>
  );
}
