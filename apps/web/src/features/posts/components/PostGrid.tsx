'use client';

import { resolveMediaUrl } from '@/lib/api';
import type { PostItem } from '../types';

interface PostGridProps {
  posts: PostItem[];
  onSelect: (post: PostItem) => void;
}

/**
 * Grid cuadrado 3×3 clásico de los perfiles de Instagram.
 */
export function PostGrid({ posts, onSelect }: PostGridProps) {
  return (
    <div className="grid grid-cols-3 gap-1 sm:gap-2">
      {posts.map((post) => (
        <button
          key={post.id}
          type="button"
          onClick={() => onSelect(post)}
          className="group relative aspect-square bg-ig-secondary overflow-hidden rounded-sm sm:rounded-md border border-ig-border cursor-pointer focus:outline-none focus:ring-2 focus:ring-ig-accent"
        >
          <img
            src={resolveMediaUrl(post.imageUrl)}
            alt={post.caption ?? `Foto de @${post.author.username}`}
            className="w-full h-full object-cover transition-transform duration-200 group-hover:scale-[1.03]"
          />
          <div className="absolute inset-0 bg-black/0 group-hover:bg-black/25 transition-colors flex items-end p-2">
            {post.caption && (
              <span className="opacity-0 group-hover:opacity-100 transition-opacity text-[11px] text-white font-medium line-clamp-2 text-left drop-shadow">
                {post.caption}
              </span>
            )}
          </div>
        </button>
      ))}
    </div>
  );
}
