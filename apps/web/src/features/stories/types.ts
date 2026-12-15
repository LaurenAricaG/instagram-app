import type { UserProfile } from '@/features/users/types';

export interface StoryItem {
  id: string;
  imageUrl: string;
  caption: string | null;
  createdAt: string;
  expiresAt: string;
  author: UserProfile;
  viewsCount: number;
  viewedByMe: boolean;
}

export interface StoryGroup {
  author: UserProfile;
  hasUnseen: boolean;
  stories: StoryItem[];
}

export interface MarkStoryViewedResponse {
  viewed: true;
  viewsCount: number;
}

export interface StoryViewerItem {
  id: string;
  viewedAt: string;
  viewer: UserProfile;
}
