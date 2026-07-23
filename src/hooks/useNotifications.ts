"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { apiRequest } from "@/lib/api-client";

export interface NotificationItem {
  _id: string;
  title: string;
  body: string;
  href: string;
  readAt: string | null;
  createdAt: string;
}

export function useNotifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const mountedRef = useRef(true);

  const fetchNotifications = useCallback(async () => {
    try {
      const data = await apiRequest<{ notifications: NotificationItem[] }>(
        "/api/notifications"
      );
      if (mountedRef.current) {
        setNotifications(data.notifications);
        setError(null);
      }
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to fetch notifications");
      }
    } finally {
      if (mountedRef.current) {
        setLoading(false);
      }
    }
  }, []);

  const markAllAsRead = useCallback(async () => {
    try {
      await apiRequest<{ ok: boolean }>("/api/notifications", {
        method: "PATCH",
        body: {},
      });
      setNotifications((prev) =>
        prev.map((n) => (n.readAt ? n : { ...n, readAt: new Date().toISOString() }))
      );
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to mark notifications as read");
      }
    }
  }, []);

  const markAsRead = useCallback(async (notificationId: string) => {
    try {
      await apiRequest<{ ok: boolean }>("/api/notifications", {
        method: "PATCH",
        body: { notificationId },
      });
      setNotifications((prev) =>
        prev.map((n) =>
          n._id === notificationId && !n.readAt
            ? { ...n, readAt: new Date().toISOString() }
            : n
        )
      );
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to mark notification as read");
      }
    }
  }, []);

  const deleteNotification = useCallback(async (notificationId: string) => {
    try {
      await apiRequest<{ ok: boolean }>("/api/notifications", {
        method: "DELETE",
        body: { notificationId },
      });
      setNotifications((prev) => prev.filter((n) => n._id !== notificationId));
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to delete notification");
      }
    }
  }, []);

  const deleteAllRead = useCallback(async () => {
    try {
      await apiRequest<{ ok: boolean }>("/api/notifications", {
        method: "DELETE",
        body: { deleteRead: true },
      });
      setNotifications((prev) => prev.filter((n) => !n.readAt));
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to delete read notifications");
      }
    }
  }, []);

  const deleteAll = useCallback(async () => {
    try {
      await apiRequest<{ ok: boolean }>("/api/notifications", {
        method: "DELETE",
        body: { deleteAll: true },
      });
      setNotifications([]);
    } catch (err) {
      if (mountedRef.current) {
        setError(err instanceof Error ? err.message : "Failed to delete all notifications");
      }
    }
  }, []);

  const unreadCount = notifications.filter((n) => !n.readAt).length;

  useEffect(() => {
    mountedRef.current = true;
    // Initial fetch using async IIFE to avoid synchronous setState in effect
    const initFetch = async () => {
      try {
        const data = await apiRequest<{ notifications: NotificationItem[] }>(
          "/api/notifications"
        );
        if (mountedRef.current) {
          setNotifications(data.notifications);
          setError(null);
        }
      } catch (err) {
        if (mountedRef.current) {
          setError(err instanceof Error ? err.message : "Failed to fetch notifications");
        }
      } finally {
        if (mountedRef.current) {
          setLoading(false);
        }
      }
    };
    initFetch();
    // Poll for new notifications every 30 seconds
    intervalRef.current = setInterval(() => {
      if (mountedRef.current) {
        fetchNotifications();
      }
    }, 30000);
    return () => {
      mountedRef.current = false;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, [fetchNotifications]);

  return {
    notifications,
    unreadCount,
    loading,
    error,
    markAllAsRead,
    markAsRead,
    deleteNotification,
    deleteAllRead,
    deleteAll,
    refresh: fetchNotifications,
  };
}