'use client';

import { useCallback, useEffect, useState } from 'react';
import { Compass, Search } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { TextInput } from '@/components/ui/TextInput';
import { useAuth } from '@/features/auth/AuthContext';
import { getErrorMessages } from '@/lib/api';
import { usePostInteractions } from '../hooks/usePostInteractions';
import { deletePost, getPosts } from '../posts.api';
import type { PostItem } from '../types';
import { CommentsModal } from './CommentsModal';
import { EditPostModal } from './EditPostModal';
import { PostDetailModal } from './PostDetailModal';
import { PostGrid } from './PostGrid';

/**
 * Vista Explorar: buscador en vivo + Grid 3×3 reutilizando PostGrid y modales.
 */
export function ExploreView() {
  const { user: currentUser } = useAuth();
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [errors, setErrors] = useState<string[]>([]);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [commentsPost, setCommentsPost] = useState<PostItem | null>(null);
  const [deletingPost, setDeletingPost] = useState(false);

  const syncSelected = useCallback((updater: (post: PostItem) => PostItem) => {
    setSelectedPost((prev) => (prev ? updater(prev) : null));
  }, []);

  const { handleToggleLike, handleToggleBookmark, adjustCommentsCount } =
    usePostInteractions({
      posts,
      setPosts,
      onError: setErrors,
      onSyncPost: syncSelected,
    });

  const loadExplore = useCallback(async (query: string) => {
    setLoading(true);
    setErrors([]);

    try {
      const page = await getPosts({
        limit: 30,
        search: query.trim() || undefined,
      });
      setPosts(page.items);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo cargar Explorar'));
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadExplore(search);
    }, 250);

    return () => clearTimeout(timer);
  }, [search, loadExplore, currentUser?.id]);

  const handleUpdated = (updated: PostItem) => {
    setPosts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSelectedPost((prev) => (prev?.id === updated.id ? updated : prev));
  };

  const handleDeleted = async (post: PostItem) => {
    setDeletingPost(true);
    setErrors([]);

    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
      setSelectedPost(null);
    } catch (err) {
      setErrors(getErrorMessages(err, 'No se pudo eliminar la publicación'));
    } finally {
      setDeletingPost(false);
    }
  };

  return (
    <div className="space-y-5">
      <Card className="p-5 space-y-4">
        <div>
          <h1 className="text-base font-bold text-ig-text">Explorar</h1>
          <p className="text-xs text-ig-muted mt-0.5">
            Busca publicaciones por descripción, ubicación o @usuario.
          </p>
        </div>

        <div className="relative">
          <Search className="h-4 w-4 text-ig-muted absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <TextInput
            aria-label="Buscar publicaciones"
            placeholder="Buscar fotos por texto, lugar o @usuario..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="pl-9"
          />
        </div>
      </Card>

      <FormErrorAlert errors={errors} />

      {loading ? (
        <Card className="py-12 flex items-center justify-center">
          <Spinner size="md" label="Cargando Explorar..." />
        </Card>
      ) : posts.length === 0 ? (
        <EmptyState
          icon={Compass}
          title={
            search.trim()
              ? 'Sin resultados en Explorar'
              : 'No hay publicaciones para explorar'
          }
          description={
            search.trim()
              ? `No encontramos publicaciones que coincidan con "${search.trim()}".`
              : 'Cuando se publiquen fotos aparecerán aquí.'
          }
        />
      ) : (
        <PostGrid posts={posts} onSelect={(post) => setSelectedPost(post)} />
      )}

      <PostDetailModal
        post={selectedPost}
        canManage={Boolean(
          selectedPost && currentUser?.id === selectedPost.author.id,
        )}
        onClose={() => setSelectedPost(null)}
        onEdit={(post) => {
          setSelectedPost(null);
          setEditingPost(post);
        }}
        onDelete={handleDeleted}
        onToggleLike={(id) => void handleToggleLike(id)}
        onToggleBookmark={(id) => void handleToggleBookmark(id)}
        onOpenComments={(post) => setCommentsPost(post)}
        deleting={deletingPost}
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
