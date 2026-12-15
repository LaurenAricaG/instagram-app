'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { Camera, PlusSquare, Users } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import { usePostInteractions } from '../hooks/usePostInteractions';
import { deletePost, getPosts } from '../posts.api';
import type { PostItem } from '../types';
import { CommentsModal } from './CommentsModal';
import { CreatePostModal } from './CreatePostModal';
import { EditPostModal } from './EditPostModal';
import { PostCard } from './PostCard';

const PAGE_LIMIT = 10;

type FeedMode = 'all' | 'following';

/**
 * Feed principal de Instagram con paginación por cursor, pestañas Para ti / Siguiendo,
 * creación, edición, borrado, Likes optimistas, Guardados y modal de Comentarios.
 */
export function FeedView() {
  const { user: currentUser, isAuthenticated } = useAuth();
  const [feedMode, setFeedMode] = useState<FeedMode>('all');
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [nextCursor, setNextCursor] = useState<string | null>(null);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [errors, setErrors] = useState<string[]>([]);
  const [createOpen, setCreateOpen] = useState(false);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [commentsPost, setCommentsPost] = useState<PostItem | null>(null);

  const { handleToggleLike, handleToggleBookmark, adjustCommentsCount } =
    usePostInteractions({
      posts,
      setPosts,
      onError: setErrors,
    });

  const activeFeed: FeedMode = isAuthenticated ? feedMode : 'all';

  const loadInitialFeed = useCallback(async () => {
    setLoading(true);
    setErrors([]);

    try {
      const page = await getPosts({ limit: PAGE_LIMIT, feed: activeFeed });
      setPosts(page.items);
      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo cargar el feed de NestJS'));
    } finally {
      setLoading(false);
    }
  }, [activeFeed]);

  useEffect(() => {
    void loadInitialFeed();
  }, [loadInitialFeed, currentUser?.id]);

  const handleLoadMore = async () => {
    if (!nextCursor || loadingMore) return;
    setLoadingMore(true);

    try {
      const page = await getPosts({
        cursor: nextCursor,
        limit: PAGE_LIMIT,
        feed: activeFeed,
      });
      setPosts((prev) => [...prev, ...page.items]);
      setNextCursor(page.nextCursor);
      setHasMore(page.hasMore);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudieron cargar más publicaciones'));
    } finally {
      setLoadingMore(false);
    }
  };

  const handleCreated = (created: PostItem) => {
    setPosts((prev) => [created, ...prev]);
  };

  const handleUpdated = (updated: PostItem) => {
    setPosts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
  };

  const handleDelete = async (post: PostItem) => {
    setDeletingId(post.id);
    setErrors([]);

    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo eliminar la publicación'));
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="p-4 space-y-3">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h2 className="text-sm font-bold text-ig-text">Feed de Instagram</h2>
            <p className="text-xs text-ig-muted">
              Publicaciones reales con Likes (#FF3040), Comentarios y Guardados.
            </p>
          </div>

          {isAuthenticated ? (
            <ActionButton
              variant="primary"
              size="sm"
              onClick={() => setCreateOpen(true)}
            >
              <PlusSquare className="h-4 w-4" />
              Crear publicación
            </ActionButton>
          ) : (
            <Link
              href="/login"
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
            >
              <PlusSquare className="h-4 w-4" />
              Entrar para publicar
            </Link>
          )}
        </div>

        {isAuthenticated && (
          <div className="flex items-center gap-2 pt-2 border-t border-ig-border">
            <ActionButton
              variant={activeFeed === 'all' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFeedMode('all')}
            >
              Para ti
            </ActionButton>
            <ActionButton
              variant={activeFeed === 'following' ? 'primary' : 'secondary'}
              size="sm"
              onClick={() => setFeedMode('following')}
            >
              Siguiendo
            </ActionButton>
          </div>
        )}
      </Card>

      <FormErrorAlert errors={errors} />

      {loading ? (
        <Card className="py-12 flex items-center justify-center">
          <Spinner size="md" label="Cargando publicaciones..." />
        </Card>
      ) : posts.length === 0 ? (
        activeFeed === 'following' ? (
          <EmptyState
            icon={Users}
            title="Tu feed Siguiendo está vacío"
            description="Sigue a otras cuentas para ver sus publicaciones aquí, o explora todo el contenido."
            action={
              <div className="flex flex-wrap items-center justify-center gap-2">
                <Link
                  href="/users"
                  className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
                >
                  Buscar cuentas
                </Link>
                <Link
                  href="/explore"
                  className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg border border-ig-border bg-ig-hover hover:bg-ig-border text-ig-text transition-colors"
                >
                  Ir a Explorar
                </Link>
              </div>
            }
          />
        ) : (
          <EmptyState
            icon={Camera}
            title="Aún no hay publicaciones"
            description="Sube la primera foto para probar Multer FileInterceptor, Likes, Comentarios y Guardados."
            action={
              isAuthenticated ? (
                <ActionButton
                  variant="primary"
                  size="sm"
                  onClick={() => setCreateOpen(true)}
                >
                  <PlusSquare className="h-4 w-4" />
                  Subir primera foto
                </ActionButton>
              ) : (
                <Link
                  href="/login"
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
                >
                  Iniciar sesión para publicar
                </Link>
              )
            }
          />
        )
      ) : (
        <div className="space-y-5">
          {posts.map((post) => (
            <PostCard
              key={post.id}
              post={post}
              canManage={currentUser?.id === post.author.id}
              onEdit={(item) => setEditingPost(item)}
              onDelete={handleDelete}
              onToggleLike={(id) => void handleToggleLike(id)}
              onToggleBookmark={(id) => void handleToggleBookmark(id)}
              onOpenComments={(item) => setCommentsPost(item)}
              deleting={deletingId === post.id}
            />
          ))}

          {hasMore && (
            <div className="flex justify-center pt-1">
              <ActionButton
                variant="secondary"
                size="md"
                onClick={() => void handleLoadMore()}
                disabled={loadingMore}
              >
                {loadingMore ? 'Cargando...' : 'Cargar más publicaciones'}
              </ActionButton>
            </div>
          )}
        </div>
      )}

      <CreatePostModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        onCreated={handleCreated}
      />

      <EditPostModal
        open={Boolean(editingPost)}
        post={editingPost}
        onClose={() => setEditingPost(null)}
        onSaved={handleUpdated}
      />

      <CommentsModal
        post={commentsPost}
        onClose={() => setCommentsPost(null)}
        onCountChange={adjustCommentsCount}
      />
    </div>
  );
}
