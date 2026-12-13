import type { ReactNode } from 'react';

export type AvatarSize = 'sm' | 'md' | 'lg' | 'xl';

interface StoryRingProps {
  hasStory?: boolean;
  seen?: boolean;
  size?: AvatarSize;
  children: ReactNode;
}

const PADDING_BY_SIZE: Record<AvatarSize, string> = {
  sm: 'p-[2px]',
  md: 'p-[2px]',
  lg: 'p-[2.5px]',
  xl: 'p-[3px]',
};

/**
 * Aro degradado reutilizable de Instagram Stories.
 * Si seen=true cambia al borde gris neutro.
 */
export function StoryRing({
  hasStory = true,
  seen = false,
  size = 'md',
  children,
}: StoryRingProps) {
  if (!hasStory) {
    return <div className="inline-flex rounded-full">{children}</div>;
  }

  const ringClass = seen ? 'bg-ig-border' : 'ig-story-ring';

  return (
    <div
      className={`inline-flex rounded-full ${ringClass} ${PADDING_BY_SIZE[size]}`}
    >
      <div className="rounded-full bg-ig-primary p-[2px]">{children}</div>
    </div>
  );
}
