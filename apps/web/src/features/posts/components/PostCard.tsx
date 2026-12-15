'use client';

import { Card } from '@/components/ui/Card';
import type { PostItem } from '../types';
import { PostActions } from './PostActions';
import { PostCaption } from './PostCaption';
import { PostHeader } from './PostHeader';
import { PostMedia } from './PostMedia';

interface PostCardProps {
  post: PostItem;
  canManage?: boolean;
  onEdit?: (post: PostItem) => void;
  onDelete?: (post: PostItem) => void;
  onToggleLike: (postId: string) => void;
  onToggleBookmark: (postId: string) => void;
  onOpenComments: (post: PostItem) => void;
  deleting?: boolean;
}

/**
 * Tarjeta completa de publicación estilo Instagram compuesta por piezas atómicas.
 */
export function PostCard({
  post,
  canManage = false,
  onEdit,
  onDelete,
  onToggleLike,
  onToggleBookmark,
  onOpenComments,
  deleting = false,
}: PostCardProps) {
  return (
    <Card className="overflow-hidden">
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
    </Card>
  );
}
