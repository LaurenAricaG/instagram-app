import { StoryRing, type AvatarSize } from './StoryRing';

interface AvatarProps {
  username: string;
  src?: string;
  size?: AvatarSize;
  hasStory?: boolean;
  storySeen?: boolean;
}

const SIZE_CLASSES: Record<AvatarSize, string> = {
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-14 w-14 text-base',
  xl: 'h-20 w-20 text-xl',
};

/**
 * Avatar circular reutilizable con iniciales de respaldo y StoryRing opcional.
 */
export function Avatar({
  username,
  src,
  size = 'md',
  hasStory = false,
  storySeen = false,
}: AvatarProps) {
  const initial = username.trim().charAt(0).toUpperCase() || '?';

  const circle = src ? (
    <img
      src={src}
      alt={`Avatar de ${username}`}
      className={`${SIZE_CLASSES[size]} rounded-full object-cover bg-ig-secondary`}
    />
  ) : (
    <div
      aria-label={`Avatar de ${username}`}
      className={`${SIZE_CLASSES[size]} rounded-full bg-ig-secondary border border-ig-border flex items-center justify-center font-semibold text-ig-text select-none`}
    >
      {initial}
    </div>
  );

  return (
    <StoryRing hasStory={hasStory} seen={storySeen} size={size}>
      {circle}
    </StoryRing>
  );
}
