import { apiFetch } from '@/lib/api';
import type {
  CommentItem,
  PaginatedPostsResponse,
  PostItem,
  ToggleBookmarkResponse,
  ToggleLikeResponse,
  UpdatePostInput,
} from './types';

export interface GetPostsParams {
  cursor?: string;
  limit?: number;
  username?: string;
  feed?: 'all' | 'following';
  search?: string;
}

export function getPosts(
  params?: GetPostsParams,
): Promise<PaginatedPostsResponse> {
  const search = new URLSearchParams();
  if (params?.cursor) search.set('cursor', params.cursor);
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.username) search.set('username', params.username);
  if (params?.feed) search.set('feed', params.feed);
  if (params?.search?.trim()) search.set('search', params.search.trim());

  const qs = search.toString();
  return apiFetch<PaginatedPostsResponse>(qs ? `/posts?${qs}` : '/posts');
}

export function getSavedPosts(): Promise<PostItem[]> {
  return apiFetch<PostItem[]>('/posts/saved');
}

export function getPostById(id: string): Promise<PostItem> {
  return apiFetch<PostItem>(`/posts/${encodeURIComponent(id)}`);
}

export function createPost(formData: FormData): Promise<PostItem> {
  return apiFetch<PostItem>('/posts', {
    method: 'POST',
    body: formData,
  });
}

export function updatePost(
  id: string,
  data: UpdatePostInput,
): Promise<PostItem> {
  return apiFetch<PostItem>(`/posts/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deletePost(id: string): Promise<{ deleted: true; id: string }> {
  return apiFetch<{ deleted: true; id: string }>(
    `/posts/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}

export function togglePostLike(postId: string): Promise<ToggleLikeResponse> {
  return apiFetch<ToggleLikeResponse>(
    `/posts/${encodeURIComponent(postId)}/like`,
    { method: 'POST' },
  );
}

export function togglePostBookmark(
  postId: string,
): Promise<ToggleBookmarkResponse> {
  return apiFetch<ToggleBookmarkResponse>(
    `/posts/${encodeURIComponent(postId)}/bookmark`,
    { method: 'POST' },
  );
}

export function getPostComments(postId: string): Promise<CommentItem[]> {
  return apiFetch<CommentItem[]>(
    `/posts/${encodeURIComponent(postId)}/comments`,
  );
}

export function createPostComment(
  postId: string,
  content: string,
): Promise<CommentItem> {
  return apiFetch<CommentItem>(
    `/posts/${encodeURIComponent(postId)}/comments`,
    {
      method: 'POST',
      body: JSON.stringify({ content }),
    },
  );
}

export function deleteComment(
  commentId: string,
): Promise<{ deleted: true; id: string; postId: string }> {
  return apiFetch<{ deleted: true; id: string; postId: string }>(
    `/comments/${encodeURIComponent(commentId)}`,
    { method: 'DELETE' },
  );
}
