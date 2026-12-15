'use client';

import Link from 'next/link';
import { Pencil, Trash2 } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Avatar } from '@/components/ui/Avatar';
import { FollowButton } from '@/features/follows/components/FollowButton';
import type { UserProfile } from '../types';

interface UserRowProps {
  user: UserProfile;
  canManage?: boolean;
  onEdit: (user: UserProfile) => void;
  onDelete: (user: UserProfile) => void;
  deleting?: boolean;
}

/**
 * Fila reutilizable de usuario estilo lista de cuentas de Instagram.
 * Muestra Editar/Eliminar al dueño y FollowButton para otras cuentas.
 */
export function UserRow({
  user,
  canManage = false,
  onEdit,
  onDelete,
  deleting = false,
}: UserRowProps) {
  return (
    <div className="flex items-center justify-between gap-3 py-3 px-4 hover:bg-ig-hover/60 transition-colors">
      <Link
        href={`/u/${user.username}`}
        className="flex items-center gap-3 min-w-0 flex-1"
      >
        <Avatar
          username={user.username}
          src={user.avatarUrl ?? undefined}
          size="md"
          hasStory
        />
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ig-text truncate">
            @{user.username}
          </p>
          <p className="text-xs text-ig-muted truncate">{user.fullName}</p>
          {user.bio && (
            <p className="text-xs text-ig-muted/90 truncate mt-0.5">
              {user.bio}
            </p>
          )}
        </div>
      </Link>

      <div className="flex items-center gap-1.5 shrink-0">
        {!canManage && (
          <FollowButton
            username={user.username}
            initialFollowing={Boolean(user.isFollowing)}
          />
        )}
        <Link
          href={`/u/${user.username}`}
          className="px-2.5 py-1.5 text-xs font-semibold rounded-lg bg-ig-hover hover:bg-ig-border text-ig-text transition-colors"
        >
          Ver perfil
        </Link>
        {canManage && (
          <>
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => onEdit(user)}
              aria-label={`Editar a ${user.username}`}
              className="px-2"
            >
              <Pencil className="h-3.5 w-3.5" />
            </ActionButton>
            <ActionButton
              variant="ghost"
              size="sm"
              onClick={() => onDelete(user)}
              disabled={deleting}
              aria-label={`Eliminar a ${user.username}`}
              className="px-2 text-ig-like hover:text-ig-like"
            >
              <Trash2 className="h-3.5 w-3.5" />
            </ActionButton>
          </>
        )}
      </div>
    </div>
  );
}
