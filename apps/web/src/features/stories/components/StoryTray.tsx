'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Card } from '@/components/ui/Card';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { getActiveStories } from '../stories.api';
import type { StoryGroup } from '../types';
import { CreateStoryModal } from './CreateStoryModal';
import { StoryTrayItem } from './StoryTrayItem';
import { StoryViewerModal } from './StoryViewerModal';

/**
 * Carrusel real de Stories 24h conectado a GET /api/stories.
 * Reemplaza la tira de prueba de Fase 0 en el inicio.
 */
export function StoryTray() {
  const { user: currentUser, isAuthenticated } = useAuth();
  const router = useRouter();
  const [groups, setGroups] = useState<StoryGroup[]>([]);
  const [loading, setLoading] = useState(true);
  const [createOpen, setCreateOpen] = useState(false);
  const [viewerGroupIndex, setViewerGroupIndex] = useState<number | null>(null);

  const loadStories = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getActiveStories();
      setGroups(data);
    } catch {
      setGroups([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadStories();
  }, [loadStories, currentUser?.id]);

  const ownGroupIndex = currentUser
    ? groups.findIndex((group) => group.author.id === currentUser.id)
    : -1;
  const ownGroup = ownGroupIndex >= 0 ? groups[ownGroupIndex] : null;
  const otherGroups = groups.filter(
    (group) => group.author.id !== currentUser?.id,
  );

  const handleOwnClick = () => {
    if (!isAuthenticated) {
      router.push('/login');
      return;
    }
    if (ownGroup && ownGroupIndex >= 0) {
      setViewerGroupIndex(ownGroupIndex);
      return;
    }
    setCreateOpen(true);
  };

  const handleStoryViewed = useCallback(
    (storyId: string, viewsCount: number) => {
      setGroups((prev) =>
        prev.map((group) => {
          const stories = group.stories.map((story) =>
            story.id === storyId
              ? { ...story, viewedByMe: true, viewsCount }
              : story,
          );
          return {
            ...group,
            stories,
            hasUnseen: stories.some((story) => !story.viewedByMe),
          };
        }),
      );
    },
    [],
  );

  const handleStoryDeleted = useCallback((storyId: string) => {
    setGroups((prev) =>
      prev
        .map((group) => {
          const stories = group.stories.filter((item) => item.id !== storyId);
          return {
            ...group,
            stories,
            hasUnseen: stories.some((item) => !item.viewedByMe),
          };
        })
        .filter((group) => group.stories.length > 0),
    );
  }, []);

  return (
    <>
      <Card className="px-4 py-4 overflow-x-auto">
        {loading ? (
          <div className="py-3 flex items-center justify-center">
            <Spinner size="sm" label="Cargando historias..." />
          </div>
        ) : (
          <div
            aria-label="Historias activas"
            className="flex items-center gap-5 min-w-max"
          >
            <StoryTrayItem
              username={currentUser?.username ?? 'tu_historia'}
              avatarUrl={currentUser?.avatarUrl}
              label="Tu historia"
              hasStory={Boolean(ownGroup)}
              storySeen={ownGroup ? !ownGroup.hasUnseen : false}
              showAddBadge
              onClick={handleOwnClick}
              onAddClick={() => {
                if (!isAuthenticated) {
                  router.push('/login');
                  return;
                }
                setCreateOpen(true);
              }}
            />

            {otherGroups.map((group) => {
              const targetIndex = groups.findIndex(
                (item) => item.author.id === group.author.id,
              );
              return (
                <StoryTrayItem
                  key={group.author.id}
                  username={group.author.username}
                  avatarUrl={group.author.avatarUrl}
                  label={group.author.username}
                  hasStory
                  storySeen={!group.hasUnseen}
                  onClick={() => setViewerGroupIndex(targetIndex)}
                />
              );
            })}
          </div>
        )}
      </Card>

      <CreateStoryModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={() => void loadStories()}
      />

      <StoryViewerModal
        groups={groups}
        initialGroupIndex={viewerGroupIndex}
        onClose={() => setViewerGroupIndex(null)}
        onStoryViewed={handleStoryViewed}
        onStoryDeleted={handleStoryDeleted}
      />
    </>
  );
}
