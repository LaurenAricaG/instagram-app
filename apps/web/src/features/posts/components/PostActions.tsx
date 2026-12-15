'use client';

import { Bookmark, Heart, MessageCircle, Send } from 'lucide-react';

/**
 * Barra de acciones de Instagram (Likes, Comentarios y Guardados se conectan en Fase 4).
 */
export function PostActions() {
  return (
    <div className="flex items-center justify-between px-4 pt-3 pb-1.5">
      <div className="flex items-center gap-4">
        <button
          type="button"
          title="Likes disponibles en Fase 4"
          aria-label="Me gusta (Fase 4)"
          className="text-ig-text hover:text-ig-muted transition-colors cursor-pointer"
        >
          <Heart className="h-6 w-6" strokeWidth={1.8} />
        </button>
        <button
          type="button"
          title="Comentarios disponibles en Fase 4"
          aria-label="Comentar (Fase 4)"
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
        title="Guardados disponibles en Fase 4"
        aria-label="Guardar (Fase 4)"
        className="text-ig-text hover:text-ig-muted transition-colors cursor-pointer"
      >
        <Bookmark className="h-6 w-6" strokeWidth={1.8} />
      </button>
    </div>
  );
}
