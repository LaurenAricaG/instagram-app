'use client';

import { Modal } from '@/components/ui/Modal';
import type { PostItem } from '../types';
import { PostActions } from './PostActions';
import { PostCaption } from './PostCaption';
import { PostHeader } from './PostHeader';
import { PostMedia } from './PostMedia';

interface PostDetailModalProps {
  post: PostItem | null;
  canManage?: boolean;
  onClose: () => void;
  onEdit?: (post: PostItem) => void;
  onDelete?: (post: PostItem) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenComments: (post: PostItem) => void;
  deleting?: boolean;
}

/**
 * Modal de detalle al hacer clic en una publicación del grid 3×3 del perfil.
 */
export function PostDetailModal({
  post,
  canManage = false,
  onClose,
  onEdit,
  onDelete,
  onToggleLike,
  onToggleBookmark,
  onOpenComments,
  deleting = false,
}: PostDetailModalProps) {
  return (
    <Modal
      open={Boolean(post)}
      onClose={onClose}
      title={post ? `Publicación de @${post.author.username}` : 'Publicación'}
    >
      {post && (
        <div className="-m-4">
          <PostHeader
            post={post}
            canManage={canManage}
            onEdit={onEdit}
            onDelete={onDelete}
            deleting={deleting}
          />
          <PostMedia
            imageUrl={post.imageUrl}
            alt={post.caption ?? `Publicación de @${post.author.username}`}
          />
          <PostActions
            likesCount={post.likesCount}
            commentsCount={post.commentsCount}
            likedByMe={post.likedByMe}
            bookmarkedByMe={post.bookmarkedByMe}
            onToggleLike={() => onToggleLike(post.id)}
            onToggleBookmark={() => onToggleBookmark(post.id)}
            onOpenComments={() => onOpenComments(post)}
          />
          <PostCaption
            username={post.author.username}
            caption={post.caption}
            createdAt={post.createdAt}
          />
        </div>
      )}
    </Modal>
  );
}
