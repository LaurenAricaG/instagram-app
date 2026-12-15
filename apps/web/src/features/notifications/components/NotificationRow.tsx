import Link from 'next/link';
import { Avatar } from '@/components/ui/Avatar';
import { formatPostRelativeTime } from '@/features/posts/format';
import { resolveMediaUrl } from '@/lib/api';
import type { NotificationItem } from '../types';

export function describeNotification(item: NotificationItem): string {
  if (item.type === 'LIKE') return 'le dio Me gusta a tu publicación';
  if (item.type === 'FOLLOW') return 'comenzó a seguirte';
  return item.message ? `comentó: "${item.message}"` : 'comentó tu publicación';
}

interface NotificationRowProps {
  notification: NotificationItem;
  onRead?: (id: string) => void;
}

/**
 * Fila reutilizable de notificación con indicador de no leída y miniatura del post.
 */
export function NotificationRow({
  notification,
  onRead,
}: NotificationRowProps) {
  const handleClick = () => {
    if (!notification.read) {
      onRead?.(notification.id);
    }
  };

  return (
    <div
      onClick={handleClick}
      className={`flex items-center justify-between gap-3 py-3 px-4 transition-colors ${
        notification.read
          ? 'hover:bg-ig-hover/50'
          : 'bg-ig-accent/5 hover:bg-ig-accent/10'
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {!notification.read && (
          <span
            aria-label="Sin leer"
            className="h-2 w-2 rounded-full bg-ig-accent shrink-0"
          />
        )}

        <Link
          href={`/u/${notification.actor.username}`}
          className="shrink-0"
        >
          <Avatar
            username={notification.actor.username}
            src={notification.actor.avatarUrl ?? undefined}
            size="sm"
            hasStory
          />
        </Link>

        <div className="min-w-0 text-sm">
          <p className="text-ig-text leading-snug">
            <Link
              href={`/u/${notification.actor.username}`}
              className="font-semibold hover:opacity-80 mr-1.5"
            >
              @{notification.actor.username}
            </Link>
            <span>{describeNotification(notification)}</span>
          </p>
          <p className="text-xs text-ig-muted mt-0.5">
            {formatPostRelativeTime(notification.createdAt)}
          </p>
        </div>
      </div>

      {notification.post && (
        <Link
          href={`/u/${notification.actor.username}`}
          className="h-11 w-11 rounded-md overflow-hidden border border-ig-border bg-ig-secondary shrink-0"
        >
          <img
            src={resolveMediaUrl(notification.post.imageUrl)}
            alt="Publicación"
            className="w-full h-full object-cover"
          />
        </Link>
      )}
    </div>
  );
}
