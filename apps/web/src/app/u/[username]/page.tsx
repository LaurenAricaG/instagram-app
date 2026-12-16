'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { ArrowLeft, Bookmark, Grid3X3, PlusSquare, UserX } from 'lucide-react';
import { Card } from '@/components/ui/Card';
import { EmptyState } from '@/components/ui/EmptyState';
import { FormErrorAlert } from '@/components/ui/FormErrorAlert';
import { Spinner } from '@/components/ui/Spinner';
import { useAuth } from '@/features/auth/AuthContext';
import { useNotifications } from '@/features/notifications/NotificationsContext';
import {
  FollowListModal,
  type FollowListMode,
} from '@/features/follows/components/FollowListModal';
import { CommentsModal } from '@/features/posts/components/CommentsModal';
import { EditPostModal } from '@/features/posts/components/EditPostModal';
import { PostDetailModal } from '@/features/posts/components/PostDetailModal';
import { PostGrid } from '@/features/posts/components/PostGrid';
import { usePostInteractions } from '@/features/posts/hooks/usePostInteractions';
import {
  deletePost,
  getPosts,
  getSavedPosts,
} from '@/features/posts/posts.api';
import type { PostItem } from '@/features/posts/types';
import { ProfileHeader } from '@/features/users/components/ProfileHeader';
import { UserFormModal } from '@/features/users/components/UserFormModal';
import type { UserProfile } from '@/features/users/types';
import { getUserByUsername } from '@/features/users/users.api';
import { getErrorMessages } from '@/lib/api';

type ProfileTab = 'posts' | 'saved';

export default function UserProfilePage() {
  const params = useParams<{ username: string }>();
  const router = useRouter();
  const { user: currentUser, refreshUser } = useAuth();
  const { liveFollowersUpdate } = useNotifications();
  const username = params?.username ?? '';

  const [user, setUser] = useState<UserProfile | null>(null);
  const [posts, setPosts] = useState<PostItem[]>([]);
  const [savedPosts, setSavedPosts] = useState<PostItem[]>([]);
  const [savedLoaded, setSavedLoaded] = useState(false);
  const [loadingSaved, setLoadingSaved] = useState(false);
  const [activeTab, setActiveTab] = useState<ProfileTab>('posts');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [postErrors, setPostErrors] = useState<string[]>([]);
  const [editOpen, setEditOpen] = useState(false);
  const [selectedPost, setSelectedPost] = useState<PostItem | null>(null);
  const [editingPost, setEditingPost] = useState<PostItem | null>(null);
  const [commentsPost, setCommentsPost] = useState<PostItem | null>(null);
  const [followModalMode, setFollowModalMode] = useState<FollowListMode | null>(
    null,
  );
  const [deletingPost, setDeletingPost] = useState(false);

  const isOwnProfile = Boolean(user && currentUser?.id === user.id);

  const syncAllLists = useCallback((updater: (post: PostItem) => PostItem) => {
    setPosts((prev) => prev.map(updater));
    setSavedPosts((prev) => prev.map(updater));
    setSelectedPost((prev) => (prev ? updater(prev) : null));
  }, []);

  const displayedPosts = activeTab === 'saved' ? savedPosts : posts;

  const { handleToggleLike, handleToggleBookmark, adjustCommentsCount } =
    usePostInteractions({
      posts: displayedPosts,
      setPosts: activeTab === 'saved' ? setSavedPosts : setPosts,
      onError: setPostErrors,
      onSyncPost: syncAllLists,
    });

  const loadProfile = useCallback(async () => {
    if (!username) return;

    setLoading(true);
    setError(null);
    setPostErrors([]);
    setSavedLoaded(false);
    setSavedPosts([]);
    setActiveTab('posts');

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
  }, [loadProfile, currentUser?.id]);

  useEffect(() => {
    if (!liveFollowersUpdate) return;
    setUser((prev) => {
      if (!prev || prev.id !== liveFollowersUpdate.userId) return prev;
      return {
        ...prev,
        _count: {
          posts: prev._count?.posts ?? 0,
          following: prev._count?.following ?? 0,
          followers: liveFollowersUpdate.followersCount,
        },
      };
    });
  }, [liveFollowersUpdate]);

  const handleSelectTab = async (tab: ProfileTab) => {
    setActiveTab(tab);
    if (tab !== 'saved' || savedLoaded || !isOwnProfile) return;

    setLoadingSaved(true);
    setPostErrors([]);
    try {
      const items = await getSavedPosts();
      setSavedPosts(items);
      setSavedLoaded(true);
    } catch (err) {
      setPostErrors(
        getErrorMessages(err, 'No se pudieron cargar tus guardados'),
      );
    } finally {
      setLoadingSaved(false);
    }
  };

  const handleSaved = (saved: UserProfile) => {
    setUser(saved);
    void refreshUser();
    if (saved.username !== username.toLowerCase()) {
      router.replace(`/u/${saved.username}`);
    }
  };

  const handlePostUpdated = (updated: PostItem) => {
    syncAllLists((item) => (item.id === updated.id ? updated : item));
  };

  const handlePostDeleted = async (post: PostItem) => {
    setDeletingPost(true);
    setPostErrors([]);

    try {
      await deletePost(post.id);
      setPosts((prev) => prev.filter((item) => item.id !== post.id));
      setSavedPosts((prev) => prev.filter((item) => item.id !== post.id));
      setSelectedPost(null);
    } catch (err) {
      setPostErrors(getErrorMessages(err, 'No se pudo eliminar la publicación'));
    } finally {
      setDeletingPost(false);
    }
  };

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
            onOpenFollowList={(mode) => setFollowModalMode(mode)}
          />

          <FormErrorAlert errors={postErrors} />

          <div className="border-t border-ig-border space-y-4">
            <div className="flex items-center justify-center gap-8">
              <button
                type="button"
                onClick={() => void handleSelectTab('posts')}
                className={`flex items-center gap-1.5 py-3 text-xs font-semibold uppercase tracking-wider border-t-2 -mt-px transition-colors cursor-pointer ${
                  activeTab === 'posts'
                    ? 'border-ig-text text-ig-text'
                    : 'border-transparent text-ig-muted hover:text-ig-text'
                }`}
              >
                <Grid3X3 className="h-3.5 w-3.5" />
                Publicaciones
              </button>

              {isOwnProfile && (
                <button
                  type="button"
                  onClick={() => void handleSelectTab('saved')}
                  className={`flex items-center gap-1.5 py-3 text-xs font-semibold uppercase tracking-wider border-t-2 -mt-px transition-colors cursor-pointer ${
                    activeTab === 'saved'
                      ? 'border-ig-text text-ig-text'
                      : 'border-transparent text-ig-muted hover:text-ig-text'
                  }`}
                >
                  <Bookmark className="h-3.5 w-3.5" />
                  Guardados
                </button>
              )}
            </div>

            {activeTab === 'saved' && loadingSaved ? (
              <Card className="py-12 flex items-center justify-center">
                <Spinner size="md" label="Cargando guardados..." />
              </Card>
            ) : displayedPosts.length === 0 ? (
              activeTab === 'saved' ? (
                <EmptyState
                  icon={Bookmark}
                  title="Sin publicaciones guardadas"
                  description="Toca el ícono de marcador en cualquier foto del Feed para guardarla aquí."
                />
              ) : (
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
              )
            ) : (
              <PostGrid
                posts={displayedPosts}
                onSelect={(post) => setSelectedPost(post)}
              />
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
            canManage={Boolean(
              selectedPost && currentUser?.id === selectedPost.author.id,
            )}
            onClose={() => setSelectedPost(null)}
            onEdit={(post) => {
              setSelectedPost(null);
              setEditingPost(post);
            }}
            onDelete={handlePostDeleted}
            onToggleLike={(id) => void handleToggleLike(id)}
            onToggleBookmark={(id) => void handleToggleBookmark(id)}
            onOpenComments={(post) => setCommentsPost(post)}
            deleting={deletingPost}
          />

          <EditPostModal
            open={Boolean(editingPost)}
            post={editingPost}
            onClose={() => setEditingPost(null)}
            onSaved={handlePostUpdated}
          />

          <CommentsModal
            post={commentsPost}
            onClose={() => setCommentsPost(null)}
            onCountChange={adjustCommentsCount}
          />

          <FollowListModal
            username={user.username}
            mode={followModalMode}
            onClose={() => setFollowModalMode(null)}
            onFollowChanged={() => {
              void getUserByUsername(user.username)
                .then(setUser)
                .catch(() => {});
            }}
          />
        </>
      )}
    </div>
  );
}
