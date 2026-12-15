'use client';

import Link from 'next/link';
import { MapPin, Pencil, Trash2 } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Avatar } from '@/components/ui/Avatar';
import { formatPostRelativeTime } from '../format';
import type { PostItem } from '../types';

interface PostHeaderProps {
  post: PostItem;
  canManage?: boolean;
  onEdit?: (post: PostItem) => void;
  onDelete?: (post: PostItem) => void;
  deleting?: boolean;
}

/**
 * Cabecera reutilizable de PostCard y PostDetailModal.
 */
export function PostHeader({
  post,
  canManage = false,
  onEdit,
  onDelete,
  deleting = false,
}: PostHeaderProps) {
  return (
    <header className="flex items-center justify-between gap-3 px-4 py-3">
      <div className="flex items-center gap-3 min-w-0">
        <Link href={`/u/${post.author.username}`} className="shrink-0">
          <Avatar
            username={post.author.username}
            src={post.author.avatarUrl ?? undefined}
            size="sm"
            hasStory
          />
        </Link>

        <div className="min-w-0">
          <div className="flex items-center gap-1.5 text-sm leading-tight">
            <Link
              href={`/u/${post.author.username}`}
              className="font-semibold text-ig-text hover:opacity-80 truncate"
            >
              {post.author.username}
            </Link>
            <span className="text-ig-muted">·</span>
            <span className="text-xs text-ig-muted shrink-0">
              {formatPostRelativeTime(post.createdAt)}
            </span>
          </div>

          {post.location && (
            <p className="text-xs text-ig-muted flex items-center gap-1 truncate mt-0.5">
              <MapPin className="h-3 w-3 shrink-0" />
              <span className="truncate">{post.location}</span>
            </p>
          )}
        </div>
      </div>

      {canManage && (onEdit || onDelete) && (
        <div className="flex items-center gap-1 shrink-0">
          {onEdit && (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => onEdit(post)}
              aria-label="Editar publicación"
              className="px-2"
            >
              <Pencil className="h-3.5 w-3.5" />
            </ActionButton>
          )}
          {onDelete && (
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => onDelete(post)}
              disabled={deleting}
              aria-label="Eliminar publicación"
              className="px-2 text-ig-like hover:text-ig-like"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </ActionButton>
          )}
        </div>
      )}
    </header>
  );
}
