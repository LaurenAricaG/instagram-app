'use client';

import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react';

interface PostActionsProps {
  likesCount: number;
  commentsCount: number;
  likedByMe: boolean;
  bookmarkedByMe: boolean;
  onToggleLike: () => void;
  onToggleBookmark: () => void;
  onOpenComments: () => void;
}

/**
 * Barra interactiva de acciones de Instagram:
 * - Corazón #FF3040 relleno al dar Like
 * - Contador de Me gusta en vivo
 * - Acceso directo a comentarios
 * - Botón de Guardados (Bookmark)
 */
export function PostActions({
  likesCount,
  commentsCount,
  likedByMe,
  bookmarkedByMe,
  onToggleLike,
  onToggleBookmark,
  onOpenComments,
}: PostActionsProps) {
  return (
    <div className="px-4 pt-3 pb-1.5 space-y-1.5">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onToggleLike}
            aria-label={likedByMe ? 'Quitar Me gusta' : 'Me gusta'}
            className={`transition-transform active:scale-90 cursor-pointer ${
              likedByMe
                ? 'text-ig-like'
                : 'text-ig-text hover:text-ig-muted'
            }`}
          >
            <Heart
              className="h-6 w-6"
              strokeWidth={1.8}
              fill={likedByMe ? 'currentColor' : 'none'}
            />
          </button>

          <button
            type="button"
            onClick={onOpenComments}
            aria-label="Comentar"
            className="text-ig-text hover:text-ig-muted transition-colors cursor-pointer"
          >
            <MessageCircle className="h-6 w-6" strokeWidth={1.8} />
          </button>

          <button
            type="button"
            title="Compartir"
            aria-label="Compartir"
            className="text-ig-text hover:text-ig-muted transition-colors cursor-pointer"
          >
            <Send className="h-6 w-6" strokeWidth={1.8} />
          </button>
        </div>

        <button
          type="button"
          onClick={onToggleBookmark}
          aria-label={
            bookmarkedByMe ? 'Quitar de guardados' : 'Guardar publicación'
          }
          className={`transition-transform active:scale-90 cursor-pointer ${
            bookmarkedByMe
              ? 'text-ig-text'
              : 'text-ig-text hover:text-ig-muted'
          }`}
        >
          <Bookmark
            className="h-6 w-6"
            strokeWidth={1.8}
            fill={bookmarkedByMe ? 'currentColor' : 'none'}
          />
        </button>
      </div>

      {likesCount > 0 && (
        <p className="text-sm font-semibold text-ig-text">
          {likesCount} {likesCount === 1 ? 'Me gusta' : 'Me gusta'}
        </p>
      )}

      {commentsCount > 0 && (
        <button
          type="button"
          onClick={onOpenComments}
          className="text-xs text-ig-muted hover:text-ig-text transition-colors cursor-pointer"
        >
          {commentsCount === 1
            ? 'Ver 1 comentario'
            : `Ver los ${commentsCount} comentarios`}
        </button>
      )}
    </div>
  );
}
