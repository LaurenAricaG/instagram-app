'use client';

import Link from 'next/link';
import { Trash2 } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Avatar } from '@/components/ui/Avatar';
import { formatPostRelativeTime } from '../format';
import type { CommentItem } from '../types';

interface CommentItemRowProps {
  comment: CommentItem;
  canDelete: boolean;
  deleting?: boolean;
  onDelete: (commentId: string) => void;
}

/**
 * Fila reutilizable de comentario dentro de CommentsModal.
 */
export function CommentItemRow({
  comment,
  canDelete,
  deleting = false,
  onDelete,
}: CommentItemRowProps) {
  return (
    <div className="flex items-start justify-between gap-2.5 py-2.5">
      <div className="flex items-start gap-2.5 min-w-0">
        <Link href={`/u/${comment.author.username}`} className="shrink-0 mt-0.5">
          <Avatar
            username={comment.author.username}
            src={comment.author.avatarUrl ?? undefined}
            size="sm"
          />
        </Link>
        <div className="min-w-0 space-y-0.5">
          <p className="text-sm text-ig-text leading-snug break-words">
            <Link
              href={`/u/${comment.author.username}`}
              className="font-semibold hover:opacity-80 mr-1.5"
            >
              {comment.author.username}
            </Link>
            <span>{comment.content}</span>
          </p>
          <p className="text-[11px] text-ig-muted">
            {formatPostRelativeTime(comment.createdAt)}
          </p>
        </div>
      </div>

      {canDelete && (
        <ActionButton
          variant="ghost"
          size="sm"
          onClick={() => onDelete(comment.id)}
          disabled={deleting}
          aria-label="Eliminar comentario"
          className="px-1.5 py-1 text-ig-muted hover:text-ig-like shrink-0"
        >
          <Trash2 className="h-3.5 w-3.5" />
        </ActionButton>
      )}
    </div>
  );
}
