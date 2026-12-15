import { apiFetch } from '@/lib/api';
import type {
  PaginatedPostsResponse,
  PostItem,
  UpdatePostInput,
} from './types';

export interface GetPostsParams {
  cursor?: string;
  limit?: number;
  username?: string;
}

export function getPosts(
  params?: GetPostsParams,
): Promise<PaginatedPostsResponse> {
  const search = new URLSearchParams();
  if (params?.cursor) search.set('cursor', params.cursor);
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.username) search.set('username', params.username);

  const qs = search.toString();
  return apiFetch<PaginatedPostsResponse>(qs ? `/posts?${qs}` : '/posts');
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
