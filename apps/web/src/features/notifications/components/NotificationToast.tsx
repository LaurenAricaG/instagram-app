'use client';

import Link from 'next/link';
import { Bell, X } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useNotifications } from '../NotificationsContext';
import { describeNotification } from './NotificationRow';

/**
 * Toast flotante en tiempo real cuando llega una nueva notificación por WebSocket.
 */
export function NotificationToast() {
  const { latestToast, dismissToast } = useNotifications();

  if (!latestToast) return null;

  return (
    <div className="fixed bottom-20 md:bottom-5 right-4 z-50 w-80 max-w-[calc(100vw-2rem)] rounded-xl border border-ig-border bg-ig-elevated shadow-xl p-3.5 flex items-start gap-3">
      <Link
        href="/notifications"
        onClick={dismissToast}
        className="flex items-start gap-3 min-w-0 flex-1"
      >
        <Avatar
          username={latestToast.actor.username}
          src={latestToast.actor.avatarUrl ?? undefined}
          size="sm"
          hasStory
        />
        <div className="min-w-0 text-xs">
          <p className="font-semibold text-ig-text flex items-center gap-1">
            <Bell className="h-3.5 w-3.5 text-ig-like shrink-0" />
            <span className="truncate">@{latestToast.actor.username}</span>
          </p>
          <p className="text-ig-muted line-clamp-2 mt-0.5">
            {describeNotification(latestToast)}
          </p>
        </div>
      </Link>

      <button
        type="button"
        onClick={dismissToast}
        aria-label="Cerrar aviso"
        className="p-1 rounded-md text-ig-muted hover:text-ig-text hover:bg-ig-hover cursor-pointer"
      >
        <X className="h-3.5 w-3.5" />
      </button>
    </div>
  );
}
