import type { UserProfile } from '@/features/users/types';

export interface PostItem {
  id: string;
  caption: string | null;
  imageUrl: string;
  location: string | null;
  createdAt: string;
  updatedAt: string;
  author: UserProfile;
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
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

export interface CommentItem {
  id: string;
  content: string;
  postId: string;
  createdAt: string;
  updatedAt: string;
  author: UserProfile;
}

export interface ToggleLikeResponse {
  liked: boolean;
  likesCount: number;
}

export interface ToggleBookmarkResponse {
  bookmarked: boolean;
}
