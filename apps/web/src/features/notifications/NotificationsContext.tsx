'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';
import { io, type Socket } from 'socket.io-client';
import { useAuth } from '@/features/auth/AuthContext';
import { getAccessToken } from '@/features/auth/auth.storage';
import { API_ORIGIN } from '@/lib/api';
import {
  getNotifications,
  getUnreadCount,
  markAllNotificationsRead,
  markNotificationRead,
} from './notifications.api';
import type { NotificationItem } from './types';

export interface LiveFollowersUpdate {
  userId: string;
  followersCount: number;
}

interface NotificationsContextValue {
  notifications: NotificationItem[];
  unreadCount: number;
  loading: boolean;
  latestToast: NotificationItem | null;
  liveFollowersUpdate: LiveFollowersUpdate | null;
  refreshNotifications: () => Promise<void>;
  markRead: (id: string) => Promise<void>;
  markAllRead: () => Promise<void>;
  dismissToast: () => void;
}

const NotificationsContext = createContext<
  NotificationsContextValue | undefined
>(undefined);

/**
 * Proveedor global de notificaciones y eventos en tiempo real con Socket.IO (/notifications).
 */
export function NotificationsProvider({ children }: { children: ReactNode }) {
  const { user, isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(false);
  const [latestToast, setLatestToast] = useState<NotificationItem | null>(null);
  const [liveFollowersUpdate, setLiveFollowersUpdate] =
    useState<LiveFollowersUpdate | null>(null);

  const refreshNotifications = useCallback(async () => {
    if (!isAuthenticated) {
      setNotifications([]);
      setUnreadCount(0);
      setLiveFollowersUpdate(null);
      return;
    }

    setLoading(true);
    try {
      const [list, unread] = await Promise.all([
        getNotifications(),
        getUnreadCount(),
      ]);
      setNotifications(list);
      setUnreadCount(unread.count);
    } catch {
      // Mantiene el estado previo si hay error transitorio de red
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    void refreshNotifications();
  }, [refreshNotifications, user?.id]);

  useEffect(() => {
    if (!isAuthenticated || !user?.id) return;

    const token = getAccessToken();
    if (!token) return;

    const socket: Socket = io(`${API_ORIGIN}/notifications`, {
      auth: { token },
      transports: ['websocket', 'polling'],
    });

    socket.on('notification:new', (incoming: NotificationItem) => {
      setNotifications((prev) => {
        if (prev.some((item) => item.id === incoming.id)) return prev;
        return [incoming, ...prev];
      });
      setUnreadCount((prev) => prev + 1);
      setLatestToast(incoming);
    });

    socket.on(
      'profile:followers-updated',
      (payload: LiveFollowersUpdate) => {
        setLiveFollowersUpdate(payload);
      },
    );

    return () => {
      socket.disconnect();
    };
  }, [isAuthenticated, user?.id]);

  useEffect(() => {
    if (!latestToast) return;
    const timer = window.setTimeout(() => setLatestToast(null), 4500);
    return () => window.clearTimeout(timer);
  }, [latestToast]);

  const markRead = useCallback(async (id: string) => {
    const updated = await markNotificationRead(id);
    setNotifications((prev) =>
      prev.map((item) => (item.id === id ? updated : item)),
    );
    setUnreadCount((prev) => Math.max(0, prev - 1));
  }, []);

  const markAllRead = useCallback(async () => {
    await markAllNotificationsRead();
    setNotifications((prev) => prev.map((item) => ({ ...item, read: true })));
    setUnreadCount(0);
  }, []);

  const dismissToast = useCallback(() => setLatestToast(null), []);

  return (
    <NotificationsContext.Provider
      value={{
        notifications,
        unreadCount,
        loading,
        latestToast,
        liveFollowersUpdate,
        refreshNotifications,
        markRead,
        markAllRead,
        dismissToast,
      }}
    >
      {children}
    </NotificationsContext.Provider>
  );
}

export function useNotifications(): NotificationsContextValue {
  const ctx = useContext(NotificationsContext);
  if (!ctx) {
    throw new Error(
      'useNotifications debe usarse dentro de <NotificationsProvider>',
    );
  }
  return ctx;
}
