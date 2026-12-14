import { apiFetch } from '@/lib/api';
import type {
  CreateUserInput,
  UpdateUserInput,
  UserProfile,
} from './types';

export function getUsers(search?: string): Promise<UserProfile[]> {
  const query = search?.trim();
  const path = query
    ? `/users?search=${encodeURIComponent(query)}`
    : '/users';

  return apiFetch<UserProfile[]>(path);
}

export function getUserByUsername(username: string): Promise<UserProfile> {
  return apiFetch<UserProfile>(
    `/users/${encodeURIComponent(username.trim().toLowerCase())}`,
  );
}

export function createUser(data: CreateUserInput): Promise<UserProfile> {
  return apiFetch<UserProfile>('/users', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function updateUser(
  id: string,
  data: UpdateUserInput,
): Promise<UserProfile> {
  return apiFetch<UserProfile>(`/users/${encodeURIComponent(id)}`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });
}

export function deleteUser(id: string): Promise<{ deleted: true; id: string }> {
  return apiFetch<{ deleted: true; id: string }>(
    `/users/${encodeURIComponent(id)}`,
    { method: 'DELETE' },
  );
}
