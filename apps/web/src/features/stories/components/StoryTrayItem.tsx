'use client';

import { Plus } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';

interface StoryTrayItemProps {
  username: string;
  avatarUrl?: string | null;
  label: string;
  hasStory: boolean;
  storySeen?: boolean;
  showAddBadge?: boolean;
  onClick: () => void;
  onAddClick?: () => void;
}

/**
 * Burbuja reutilizable del carrusel de Stories:
 * - Usa StoryRing degradado cuando hay historias sin ver y gris cuando ya se vieron
 * - Opcionalmente muestra el botón `+` para subir una nueva historia
 */
export function StoryTrayItem({
  username,
  avatarUrl,
  label,
  hasStory,
  storySeen = false,
  showAddBadge = false,
  onClick,
  onAddClick,
}: StoryTrayItemProps) {
  return (
    <div className="flex flex-col items-center gap-1.5 shrink-0">
      <div className="relative">
        <button
          type="button"
          onClick={onClick}
          aria-label={label}
          className="block rounded-full transition-transform active:scale-95 cursor-pointer focus:outline-none"
        >
          <Avatar
            username={username}
            src={avatarUrl ?? undefined}
            size="lg"
            hasStory={hasStory}
            storySeen={storySeen}
          />
        </button>

        {showAddBadge && onAddClick && (
          <button
            type="button"
            onClick={(event) => {
              event.stopPropagation();
              onAddClick();
            }}
            aria-label="Agregar historia"
            className="absolute -bottom-0.5 -right-0.5 h-5 w-5 rounded-full bg-ig-accent hover:bg-ig-accent-hover text-white border-2 border-ig-elevated flex items-center justify-center cursor-pointer transition-colors"
          >
            <Plus className="h-3 w-3" strokeWidth={3} />
          </button>
        )}
      </div>

      <span className="text-xs text-ig-muted max-w-[70px] truncate">
        {label}
      </span>
    </div>
  );
}
