'use client';

import { useCallback, type Dispatch, type SetStateAction } from 'react';
import { useRouter } from 'next/navigation';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import { togglePostBookmark, togglePostLike } from '../posts.api';
import type { PostItem } from '../types';

interface UsePostInteractionsOptions {
  posts: PostItem[];
  setPosts: Dispatch<SetStateAction<PostItem[]>>;
  onError?: (messages: string[]) => void;
  onSyncPost?: (updater: (post: PostItem) => PostItem) => void;
}

/**
 * Hook compartido entre FeedView y el Perfil para manejar Likes y Guardados
 * con actualización optimista (UI instantánea + rollback si falla el servidor).
 */
export function usePostInteractions({
  posts,
  setPosts,
  onError,
  onSyncPost,
}: UsePostInteractionsOptions) {
  const { isAuthenticated } = useAuth();
  const router = useRouter();

  const applyPostUpdate = useCallback(
    (postId: string, updater: (post: PostItem) => PostItem) => {
      setPosts((prev) =>
        prev.map((item) => (item.id === postId ? updater(item) : item)),
      );
      onSyncPost?.((item) => (item.id === postId ? updater(item) : item));
    },
    [setPosts, onSyncPost],
  );

  const handleToggleLike = useCallback(
    async (postId: string) => {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }

      const target = posts.find((item) => item.id === postId);
      if (!target) return;

      const prevLiked = target.likedByMe;
      const prevCount = target.likesCount;

      applyPostUpdate(postId, (item) => ({
        ...item,
        likedByMe: !prevLiked,
        likesCount: Math.max(0, prevCount + (prevLiked ? -1 : 1)),
      }));

      try {
        const res = await togglePostLike(postId);
        applyPostUpdate(postId, (item) => ({
          ...item,
          likedByMe: res.liked,
          likesCount: res.likesCount,
        }));
      } catch (err) {
        applyPostUpdate(postId, (item) => ({
          ...item,
          likedByMe: prevLiked,
          likesCount: prevCount,
        }));
        onError?.(getErrorMessages(err, 'No se pudo actualizar el Me gusta'));
      }
    },
    [isAuthenticated, router, posts, applyPostUpdate, onError],
  );

  const handleToggleBookmark = useCallback(
    async (postId: string) => {
      if (!isAuthenticated) {
        router.push('/login');
        return;
      }

      const target = posts.find((item) => item.id === postId);
      if (!target) return;

      const prevBookmarked = target.bookmarkedByMe;

      applyPostUpdate(postId, (item) => ({
        ...item,
        bookmarkedByMe: !prevBookmarked,
      }));

      try {
        const res = await togglePostBookmark(postId);
        applyPostUpdate(postId, (item) => ({
          ...item,
          bookmarkedByMe: res.bookmarked,
        }));
      } catch (err) {
        applyPostUpdate(postId, (item) => ({
          ...item,
          bookmarkedByMe: prevBookmarked,
        }));
        onError?.(getErrorMessages(err, 'No se pudo actualizar Guardados'));
      }
    },
    [isAuthenticated, router, posts, applyPostUpdate, onError],
  );

  const adjustCommentsCount = useCallback(
    (postId: string, delta: number) => {
      applyPostUpdate(postId, (item) => ({
        ...item,
        commentsCount: Math.max(0, item.commentsCount + delta),
      }));
    },
    [applyPostUpdate],
  );

  return {
    handleToggleLike,
    handleToggleBookmark,
    adjustCommentsCount,
  };
}
