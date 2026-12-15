import { apiFetch } from '@/lib/api';
import type {
  MarkStoryViewedResponse,
  StoryGroup,
  StoryItem,
  StoryViewerItem,
} from './types';

export function getActiveStories(): Promise<StoryGroup[]> {
  return apiFetch<StoryGroup[]>('/stories');
}

export function createStory(formData: FormData): Promise<StoryItem> {
  return apiFetch<StoryItem>('/stories', {
    method: 'POST',
    body: formData,
  });
}

export function markStoryViewed(
  storyId: string,
): Promise<MarkStoryViewedResponse> {
  return apiFetch<MarkStoryViewedResponse>(
    `/stories/${encodeURIComponent(storyId)}/view`,
    { method: 'POST' },
  );
}

export function getStoryViewers(storyId: string): Promise<StoryViewerItem[]> {
  return apiFetch<StoryViewerItem[]>(
    `/stories/${encodeURIComponent(storyId)}/views`,
  );
}

export function deleteStory(
  storyId: string,
): Promise<{ deleted: true; id: string }> {
  return apiFetch<{ deleted: true; id: string }>(
    `/stories/${encodeURIComponent(storyId)}`,
    { method: 'DELETE' },
  );
}
