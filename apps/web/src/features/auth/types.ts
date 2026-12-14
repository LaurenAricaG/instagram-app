import type { UserProfile } from '@/features/users/types';

export interface AuthResponse {
  accessToken: string;
  user: UserProfile;
}

export interface RegisterInput {
  username: string;
  email: string;
  fullName: string;
  password: string;
}

export interface LoginInput {
  identifier: string;
  password: string;
}
