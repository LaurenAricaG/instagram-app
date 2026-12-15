export interface UserProfile {
  id: string;
  username: string;
  email: string;
  fullName: string;
  bio: string | null;
  avatarUrl: string | null;
  website: string | null;
  createdAt: string;
  updatedAt: string;
  isFollowing?: boolean;
  _count?: {
    posts: number;
    followers?: number;
    following?: number;
  };
}

export interface CreateUserInput {
  username: string;
  email: string;
  fullName: string;
  bio?: string;
  avatarUrl?: string;
  website?: string;
}

export type UpdateUserInput = Partial<CreateUserInput>;
