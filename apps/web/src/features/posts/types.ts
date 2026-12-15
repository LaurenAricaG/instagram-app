import type { UserProfile } from '@/features/users/types';

export interface PostItem {
  id: string;
  caption: string | null;
  imageUrl: string;
  location: string | null;
  createdAt: string;
  updatedAt: string;
  author: UserProfile;
}

export interface PaginatedPostsResponse {
  items: PostItem[];
  nextCursor: string | null;
  hasMore: boolean;
}

export interface UpdatePostInput {
  caption?: string;
  location?: string;
}
