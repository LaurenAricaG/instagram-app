'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Eye } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Modal } from '@/components/ui/Modal';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { FollowButton } from '@/features/follows/components/FollowButton';
import { formatPostRelativeTime } from '@/features/posts/format';
import { getErrorMessages } from '@/lib/api';
import { getStoryViewers } from '../stories.api';
import type { StoryViewerItem } from '../types';

interface StoryViewersModalProps {
  storyId: string | null;
  open: boolean;
  onClose: () => void;
  onNavigate?: () => void;
}

/**
 * Modal reutilizable que muestra qué cuentas vieron la historia del autor.
 */
export function StoryViewersModal({
  storyId,
  open,
  onClose,
  onNavigate,
}: StoryViewersModalProps) {
  const { user: currentUser } = useAuth();
  const [viewers, setViewers] = useState<StoryViewerItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const loadViewers = useCallback(async (id: string) => {
    setLoading(true);
    setErrors([]);

    try {
      const list = await getStoryViewers(id);
      setViewers(list);
    } catch (err) {
      setErrors(
        getErrorMessages(err, 'No se pudo cargar quién vio esta historia'),
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!open || !storyId) return;
    void loadViewers(storyId);
  }, [open, storyId, loadViewers]);

  return (
    <Modal open={open} onClose={onClose} title="Personas que vieron tu historia">
      <div className="space-y-3">
        <FormErrorAlert errors={errors} />

        {loading ? (
          <div className="py-10 flex justify-center">
            <Spinner size="md" label="Cargando vistas..." />
          </div>
        ) : viewers.length === 0 ? (
          <EmptyState
            icon={Eye}
            title="Aún sin visualizaciones"
            description="Cuando alguien abra tu historia, aparecerá en esta lista."
          />
        ) : (
          <div className="max-h-80 overflow-y-auto divide-y divide-ig-border">
            {viewers.map((entry) => {
              const isSelf = currentUser?.id === entry.viewer.id;

              return (
                <div
                  key={entry.id}
                  className="flex items-center justify-between gap-3 py-2.5"
                >
                  <Link
                    href={`/u/${entry.viewer.username}`}
                    onClick={() => {
                      onClose();
                      onNavigate?.();
                    }}
                    className="flex items-center gap-2.5 min-w-0 flex-1"
                  >
                    <Avatar
                      username={entry.viewer.username}
                      src={entry.viewer.avatarUrl ?? undefined}
                      size="sm"
                      hasStory
                    />
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-ig-text truncate">
                        @{entry.viewer.username}
                        {isSelf && (
                          <span className="ml-1.5 text-[11px] font-normal text-ig-muted">
                            (Tú)
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-ig-muted truncate">
                        {entry.viewer.fullName} ·{' '}
                        {formatPostRelativeTime(entry.viewedAt)}
                      </p>
                    </div>
                  </Link>

                  <FollowButton
                    username={entry.viewer.username}
                    initialFollowing={Boolean(entry.viewer.isFollowing)}
                  />
                </div>
              );
            })}
          </div>
        )}
      </div>
    </Modal>
  );
}
