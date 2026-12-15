'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { ChevronLeft, ChevronRight, Eye, Trash2, X } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { useAuth } from '@/features/auth/AuthContext';
import { formatPostRelativeTime } from '@/features/posts/format';
import { resolveMediaUrl } from '@/lib/api';
import { deleteStory, markStoryViewed } from '../stories.api';
import type { StoryGroup } from '../types';
import { StoryProgressBar } from './StoryProgressBar';
import { StoryViewersModal } from './StoryViewersModal';

const STORY_DURATION_MS = 5000;
const TICK_MS = 50;

interface StoryViewerModalProps {
  groups: StoryGroup[];
  initialGroupIndex: number | null;
  onClose: () => void;
  onStoryViewed: (storyId: string, viewsCount: number) => void;
  onStoryDeleted: (storyId: string) => void;
}

/**
 * Visor modal de Instagram Stories con barra de progreso de 5s,
 * navegación entre historias/grupos, conteo de vistas y borrado del autor.
 */
export function StoryViewerModal({
  groups,
  initialGroupIndex,
  onClose,
  onStoryViewed,
  onStoryDeleted,
}: StoryViewerModalProps) {
  const { user: currentUser, isAuthenticated } = useAuth();
  const [groupIndex, setGroupIndex] = useState(0);
  const [storyIndex, setStoryIndex] = useState(0);
  const [progress, setProgress] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [viewersOpen, setViewersOpen] = useState(false);
  const viewedIdsRef = useRef<Set<string>>(new Set());

  const open =
    initialGroupIndex !== null &&
    initialGroupIndex >= 0 &&
    initialGroupIndex < groups.length;

  useEffect(() => {
    if (initialGroupIndex === null) return;
    const group = groups[initialGroupIndex];
    const firstUnseen = group
      ? group.stories.findIndex((item) => !item.viewedByMe)
      : -1;
    setGroupIndex(initialGroupIndex);
    setStoryIndex(firstUnseen >= 0 ? firstUnseen : 0);
    setProgress(0);
    setViewersOpen(false);
  }, [initialGroupIndex]);

  const activeGroup = open ? groups[groupIndex] : undefined;
  const activeStory = activeGroup?.stories[storyIndex];

  const goNext = useCallback(() => {
    if (!activeGroup) {
      onClose();
      return;
    }

    if (storyIndex + 1 < activeGroup.stories.length) {
      setStoryIndex((prev) => prev + 1);
      setProgress(0);
      return;
    }

    if (groupIndex + 1 < groups.length) {
      const nextGroup = groups[groupIndex + 1];
      const nextUnseen = nextGroup.stories.findIndex((s) => !s.viewedByMe);
      setGroupIndex((prev) => prev + 1);
      setStoryIndex(nextUnseen >= 0 ? nextUnseen : 0);
      setProgress(0);
      return;
    }

    onClose();
  }, [activeGroup, storyIndex, groupIndex, groups, onClose]);

  const goPrev = useCallback(() => {
    if (storyIndex > 0) {
      setStoryIndex((prev) => prev - 1);
      setProgress(0);
      return;
    }

    if (groupIndex > 0) {
      const prevGroup = groups[groupIndex - 1];
      setGroupIndex((prev) => prev - 1);
      setStoryIndex(Math.max(0, prevGroup.stories.length - 1));
      setProgress(0);
    }
  }, [storyIndex, groupIndex, groups]);

  useEffect(() => {
    if (!open || !activeStory) return;

    if (
      isAuthenticated &&
      !activeStory.viewedByMe &&
      !viewedIdsRef.current.has(activeStory.id)
    ) {
      viewedIdsRef.current.add(activeStory.id);
      void markStoryViewed(activeStory.id)
        .then((res) => {
          onStoryViewed(activeStory.id, res.viewsCount);
        })
        .catch(() => {
          viewedIdsRef.current.delete(activeStory.id);
        });
    }
  }, [open, activeStory, isAuthenticated, onStoryViewed]);

  useEffect(() => {
    if (!open || !activeStory || viewersOpen) return;

    const startedAt = Date.now();
    const timer = window.setInterval(() => {
      const elapsed = Date.now() - startedAt;
      const pct = Math.min(100, (elapsed / STORY_DURATION_MS) * 100);
      setProgress(pct);
      if (pct >= 100) {
        window.clearInterval(timer);
        goNext();
      }
    }, TICK_MS);

    return () => window.clearInterval(timer);
  }, [open, activeStory?.id, viewersOpen, goNext]);

  useEffect(() => {
    if (!open || viewersOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
      if (event.key === 'ArrowRight') goNext();
      if (event.key === 'ArrowLeft') goPrev();
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [open, viewersOpen, onClose, goNext, goPrev]);

  if (!open || !activeGroup || !activeStory) return null;

  const isAuthor = currentUser?.id === activeStory.author.id;
  const canGoPrev = groupIndex > 0 || storyIndex > 0;

  const handleDelete = async () => {
    if (deleting) return;
    setDeleting(true);
    try {
      await deleteStory(activeStory.id);
      onStoryDeleted(activeStory.id);
      onClose();
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Historia de @${activeStory.author.username}`}
      className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-3 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-[380px] aspect-[9/16] max-h-[90vh] rounded-2xl overflow-hidden bg-zinc-950 border border-white/15 shadow-2xl flex flex-col"
        onClick={(event) => event.stopPropagation()}
      >
        <img
          src={resolveMediaUrl(activeStory.imageUrl)}
          alt={activeStory.caption ?? `Historia de @${activeStory.author.username}`}
          className="absolute inset-0 w-full h-full object-cover"
        />

        <div className="relative z-10 bg-gradient-to-b from-black/75 via-black/30 to-transparent p-3.5 space-y-3">
          <StoryProgressBar
            total={activeGroup.stories.length}
            currentIndex={storyIndex}
            progressPercent={progress}
          />

          <div className="flex items-center justify-between gap-2">
            <Link
              href={`/u/${activeStory.author.username}`}
              onClick={onClose}
              className="flex items-center gap-2.5 min-w-0"
            >
              <Avatar
                username={activeStory.author.username}
                src={activeStory.author.avatarUrl ?? undefined}
                size="sm"
              />
              <div className="min-w-0 text-white">
                <p className="text-xs font-semibold truncate">
                  @{activeStory.author.username}
                </p>
                <p className="text-[11px] text-white/75">
                  {formatPostRelativeTime(activeStory.createdAt)}
                </p>
              </div>
            </Link>

            <div className="flex items-center gap-1.5 shrink-0">
              {isAuthor && (
                <button
                  type="button"
                  onClick={() => void handleDelete()}
                  disabled={deleting}
                  aria-label="Eliminar historia"
                  className="p-1.5 rounded-full text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              )}
              <button
                type="button"
                onClick={onClose}
                aria-label="Cerrar historia"
                className="p-1.5 rounded-full text-white/90 hover:bg-white/15 transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Zonas laterales de navegación */}
        <div className="relative z-10 flex-1 flex items-center justify-between px-2">
          {canGoPrev ? (
            <button
              type="button"
              onClick={goPrev}
              aria-label="Historia anterior"
              className="h-8 w-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
            >
              <ChevronLeft className="h-5 w-5" />
            </button>
          ) : (
            <span />
          )}

          <button
            type="button"
            onClick={goNext}
            aria-label="Siguiente historia"
            className="h-8 w-8 rounded-full bg-black/45 hover:bg-black/70 text-white flex items-center justify-center transition-colors cursor-pointer"
          >
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>

        {(activeStory.caption || isAuthor) && (
          <div className="relative z-10 bg-gradient-to-t from-black/80 via-black/40 to-transparent p-4 space-y-2 text-white">
            {activeStory.caption && (
              <p className="text-sm text-center leading-snug">
                {activeStory.caption}
              </p>
            )}
            {isAuthor && (
              <div className="flex justify-center">
                <button
                  type="button"
                  onClick={() => setViewersOpen(true)}
                  className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white/15 hover:bg-white/25 text-xs font-medium text-white transition-colors cursor-pointer"
                >
                  <Eye className="h-3.5 w-3.5" />
                  <span>
                    {activeStory.viewsCount}{' '}
                    {activeStory.viewsCount === 1 ? 'vista' : 'vistas'} · Ver
                    quiénes
                  </span>
                </button>
              </div>
            )}
          </div>
        )}
      </div>

      <StoryViewersModal
        storyId={activeStory.id}
        open={viewersOpen}
        onClose={() => setViewersOpen(false)}
        onNavigate={() => {
          setViewersOpen(false);
          onClose();
        }}
      />
    </div>
  );
}
