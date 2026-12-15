'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Users } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import type { UserProfile } from '@/features/users/types';
import { getErrorMessages } from '@/lib/api';
import { getFollowers, getFollowing } from '../follows.api';
import { FollowButton } from './FollowButton';

export type FollowListMode = 'followers' | 'following';

interface FollowListModalProps {
  username: string;
  mode: FollowListMode | null;
  onClose: () => void;
  onFollowChanged?: () => void;
}

/**
 * Modal reutilizable para ver la lista de Seguidores o Seguidos de un perfil.
 */
export function FollowListModal({
  username,
  mode,
  onClose,
  onFollowChanged,
}: FollowListModalProps) {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const loadList = useCallback(async (target: string, listMode: FollowListMode) => {
    setLoading(true);
    setErrors([]);

    try {
      const list =
        listMode === 'followers'
          ? await getFollowers(target)
          : await getFollowing(target);
      setUsers(list);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo cargar la lista'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!mode) return;
    void loadList(username, mode);
  }, [username, mode, loadList]);

  const title =
    mode === 'followers'
      ? `Seguidores de @${username}`
      : `Cuentas que sigue @${username}`;

  return (
    <Modal open={Boolean(mode)} onClose={onClose} title={title}>
      <div className="space-y-3">
        <FormErrorAlert errors={errors} />

        {loading ? (
          <div className="py-10 flex justify-center">
            <Spinner size="md" label="Cargando cuentas..." />
          </div>
        ) : users.length === 0 ? (
          <EmptyState
            icon={Users}
            title={
              mode === 'followers'
                ? 'Aún sin seguidores'
                : 'Aún no sigue a nadie'
            }
            description={
              mode === 'followers'
                ? `Cuando alguien siga a @${username}, aparecerá aquí.`
                : `@${username} todavía no sigue ninguna cuenta.`
            }
          />
        ) : (
          <div className="max-h-80 overflow-y-auto divide-y divide-ig-border">
            {users.map((item) => (
              <div
                key={item.id}
                className="flex items-center justify-between gap-3 py-2.5"
              >
                <Link
                  href={`/u/${item.username}`}
                  onClick={onClose}
                  className="flex items-center gap-2.5 min-w-0 flex-1"
                >
                  <Avatar
                    username={item.username}
                    src={item.avatarUrl ?? undefined}
                    size="sm"
                    hasStory
                  />
                  <div className="min-w-0">
                    <p className="text-sm font-semibold text-ig-text truncate">
                      @{item.username}
                    </p>
                    <p className="text-xs text-ig-muted truncate">
                      {item.fullName}
                    </p>
                  </div>
                </Link>

                <FollowButton
                  username={item.username}
                  initialFollowing={Boolean(item.isFollowing)}
                  onToggle={() => onFollowChanged?.()}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    </Modal>
  );
}
