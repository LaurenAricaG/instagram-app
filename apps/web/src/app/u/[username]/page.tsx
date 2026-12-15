'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Grid3X3, PlusSquare, UserX } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { EditPostModal } from '@/features/posts/components/EditPostModal';
import { PostDetailModal } from '@/features/posts/components/PostDetailModal';
import { PostGrid } from '@/features/posts/components/PostGrid';
import { deletePost, getPosts } from '@/features/posts/posts.api';
import type { PostItem } from '@/features/posts/types';
import { ProfileHeader } from '@/features/users/components/ProfileHeader';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import type { UserProfile } from '@/features/users/types';
import { getUserByUsername } from '@/features/users/users.api';
import { getErrorMessages } from '@/lib/api';

export default function UserProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { user: currentUser, refreshUser } = useAuth();
  const username = params?.username ?? '';

  const [user, setUser] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postErrors, setPostErrors] = useState<string[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [deletingPost, setDeletingPost] = useState(false);

  const loadProfile = useCallback(async () => {
    if (!username) return;

    setLoading(true);
    setError(null);
    setPostErrors([]);

    try {
      const [profile, postsPage] = await Promise.all([
        getUserByUsername(username),
        getPosts({ username, limit: 30 }),
      ]);
      setUser(profile);
      setPosts(postsPage.items);
    } catch (err) {
      setUser(null);
      setPosts([]);
      setError(getErrorMessages(err, 'No se pudo cargar el perfil').join('. '));
    } finally {
      setLoading(false);
    }
  }, [username]);

  useEffect(() => {
    void loadProfile();
  }, [loadProfile]);

  const handleSaved = (saved: UserProfile) => {
    setUser(saved);
    void refreshUser();
    if (saved.username !== username.toLowerCase()) {
      router.replace(`/u/${saved.username}`);
    }
  };

  const handlePostUpdated = (updated: PostItem) => {
    setPosts((prev) =>
      prev.map((item) => (item.id === updated.id ? updated : item)),
    );
    setSelectedPost((prev) => (prev?.id === updated.id ? updated : prev));
  };

  const handlePostDeleted = async (post: PostItem) => {
    setDeletingPost(true);
    setPostErrors([]);

    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
      setSelectedPost(null);
    } catch (err) {
      setPostErrors(getErrorMessages(err, 'No se pudo eliminar la publicación'));
    } finally {
      setDeletingPost(false);
    }
  };

  const isOwnProfile = Boolean(user && currentUser?.id === user.id);

  return (
    <div className="space-y-5">
      <div>
        <Link
          href="/users"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-ig-muted hover:text-ig-text transition-colors"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Volver al directorio
        </Link>
      </div>

      {loading ? (
        <Card className="py-14 flex items-center justify-center">
          <Spinner size="md" label="Cargando perfil..." />
        </Card>
      ) : error || !user ? (
        <EmptyState
          icon={UserX}
          title="Perfil no encontrado"
          description={
            error ?? `No pudimos encontrar la cuenta @${username}.`
          }
          action={
            <Link
              href="/users"
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
            >
              Ir a Usuarios
            </Link>
          }
        />
      ) : (
        <>
          <ProfileHeader
            user={user}
            postsCount={posts.length}
            canEdit={isOwnProfile}
            onEdit={() => setEditOpen(true)}
          />

          <FormErrorAlert errors={postErrors} />

          <div className="border-t border-ig-border pt-4 space-y-4">
            <div className="flex items-center justify-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-ig-text">
              <Grid3X3 className="h-3.5 w-3.5" />
              Publicaciones
            </div>

            {posts.length === 0 ? (
              <EmptyState
                icon={Grid3X3}
                title="Aún no hay publicaciones"
                description={
                  isOwnProfile
                    ? 'Comparte tu primera foto para verla aquí en formato grid 3×3.'
                    : `@${user.username} todavía no ha subido fotos.`
                }
                action={
                  isOwnProfile ? (
                    <Link
                      href="/create"
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg bg-ig-accent hover:bg-ig-accent-hover text-white transition-colors"
                    >
                      <PlusSquare className="h-3.5 w-3.5" />
                      Subir foto
                    </Link>
                  ) : undefined
                }
              />
            ) : (
              <PostGrid posts={posts} onSelect={(post) => setSelectedPost(post)} />
            )}
          </div>

          <UserFormModal
            open={editOpen}
            onClose={() => setEditOpen(false)}
            user={user}
            onSaved={handleSaved}
          />

          <PostDetailModal
            post={selectedPost}
            canManage={isOwnProfile}
            onClose={() => setSelectedPost(null)}
            onEdit={(post) => {
              setSelectedPost(null);
              setEditingPost(post);
            }}
            onDelete={handlePostDeleted}
            deleting={deletingPost}
          />

          <EditPostModal
            open={Boolean(editingPost)}
            post={editingPost}
            onClose={() => setEditingPost(null)}
            onSaved={handlePostUpdated}
          />
        </>
      )}
    </div>
  );
}
