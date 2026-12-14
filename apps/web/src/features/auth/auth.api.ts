import { apiFetch } from '@/lib/api';
import type { UserProfile } from '@/features/users/types';
import type { AuthResponse, LoginInput, RegisterInput } from './types';

export function registerUser(data: RegisterInput): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/register', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function loginUser(data: LoginInput): Promise<AuthResponse> {
  return apiFetch<AuthResponse>('/auth/login', {
    method: 'POST',
    body: JSON.stringify(data),
  });
}

export function getCurrentUser(): Promise<UserProfile> {
  return apiFetch<UserProfile>('/auth/me');
}
