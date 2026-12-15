import Link from 'next/link';
import { formatPostRelativeTime } from '../format';

interface PostCaptionProps {
  username: string;
  caption: string | null;
  createdAt: string;
}

/**
 * Pie de foto y fecha reutilizable para PostCard y PostDetailModal.
 */
export function PostCaption({
  username,
  caption,
  createdAt,
}: PostCaptionProps) {
  return (
    <div className="px-4 pb-4 space-y-1.5">
      {caption && (
        <p className="text-sm text-ig-text leading-snug whitespace-pre-line">
          <Link
            href={`/u/${username}`}
            className="font-semibold hover:opacity-80 mr-1.5"
          >
            {username}
          </Link>
          <span>{caption}</span>
        </p>
      )}
      <p className="text-[11px] uppercase tracking-wide text-ig-muted">
        {formatPostRelativeTime(createdAt)}
      </p>
    </div>
  );
}
