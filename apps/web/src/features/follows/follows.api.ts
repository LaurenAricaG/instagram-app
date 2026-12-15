import { apiFetch } from '@/lib/api';
import type { UserProfile } from '@/features/users/types';

export interface ToggleFollowResponse {
  following: boolean;
  followersCount: number;
}

export function toggleFollow(username: string): Promise<ToggleFollowResponse> {
  return apiFetch<ToggleFollowResponse>(
    `/users/${encodeURIComponent(username.trim().toLowerCase())}/follow`,
    { method: 'POST' },
  );
}

export function getFollowers(username: string): Promise<UserProfile[]> {
  return apiFetch<UserProfile[]>(
    `/users/${encodeURIComponent(username.trim().toLowerCase())}/followers`,
  );
}

export function getFollowing(username: string): Promise<UserProfile[]> {
  return apiFetch<UserProfile[]>(
    `/users/${encodeURIComponent(username.trim().toLowerCase())}/following`,
  );
}
