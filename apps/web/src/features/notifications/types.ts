import type { UserProfile } from '@/features/users/types';

export type NotificationType = 'LIKE' | 'COMMENT' | 'FOLLOW';

export interface NotificationItem {
  id: string;
  type: NotificationType;
  message: string | null;
  read: boolean;
  createdAt: string;
  postId: string | null;
  actor: UserProfile;
  post: {
    id: string;
    imageUrl: string;
  } | null;
}
