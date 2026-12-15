import { ExternalLink, Pencil } from 'lucide-react';
import { ActionButton } from '@/components/ui/ActionButton';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import type { UserProfile } from '../types';

interface ProfileHeaderProps {
  user: UserProfile;
  postsCount?: number;
  canEdit?: boolean;
  onEdit: () => void;
}

/**
 * Cabecera de perfil estilo Instagram con Avatar XL, contadores reales y bio.
 */
export function ProfileHeader({
  user,
  postsCount,
  canEdit = false,
  onEdit,
}: ProfileHeaderProps) {
  const realPostsCount = postsCount ?? user._count?.posts ?? 0;

  const stats = [
    { label: 'publicaciones', value: realPostsCount },
    { label: 'seguidores', value: 0 },
    { label: 'seguidos', value: 0 },
  ];

  return (
    <Card className="p-6">
      <div className="flex flex-col sm:flex-row sm:items-start gap-6">
        <div className="flex justify-center sm:justify-start shrink-0">
          <Avatar
            username={user.username}
            src={user.avatarUrl ?? undefined}
            size="xl"
            hasStory
          />
        </div>

        <div className="flex-1 min-w-0 space-y-4">
          <div className="flex flex-wrap items-center gap-3">
            <h1 className="text-xl font-normal text-ig-text">
              @{user.username}
            </h1>
            {canEdit && (
              <ActionButton variant="secondary" size="sm" onClick={onEdit}>
                <Pencil className="h-3.5 w-3.5" />
                Editar perfil
              </ActionButton>
            )}
          </div>

          <ul className="flex items-center gap-6 text-sm">
            {stats.map((stat) => (
              <li key={stat.label} className="flex items-center gap-1.5">
                <span className="font-semibold text-ig-text">{stat.value}</span>
                <span className="text-ig-muted">{stat.label}</span>
              </li>
            ))}
          </ul>

          <div className="space-y-1 text-sm">
            <p className="font-semibold text-ig-text">{user.fullName}</p>
            {user.bio && (
              <p className="text-ig-text whitespace-pre-line">{user.bio}</p>
            )}
            {user.website && (
              <a
                href={user.website}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 text-xs font-semibold text-ig-accent hover:underline"
              >
                {user.website}
                <ExternalLink className="h-3 w-3" />
              </a>
            )}
          </div>
        </div>
      </div>
    </Card>
  );
}
