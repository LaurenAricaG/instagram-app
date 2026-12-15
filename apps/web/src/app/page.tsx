import Link from 'next/link';
import { Users } from 'lucide-react';
import { Avatar } from '@/components/ui/Avatar';
import { Card } from '@/components/ui/Card';
import { StatusBadge } from '@/components/ui/StatusBadge';
import { SessionBanner } from '@/features/auth/components/SessionBanner';
import { ApiHealthCard } from '@/features/health/ApiHealthCard';
import { FeedView } from '@/features/posts/components/FeedView';

const STORY_PREVIEWS = [
  { username: 'tu_historia', hasStory: true, seen: false },
  { username: 'nestjs_dev', hasStory: true, seen: false },
  { username: 'nextjs_ui', hasStory: true, seen: false },
  { username: 'supabase_db', hasStory: true, seen: true },
  { username: 'tailwind_css', hasStory: true, seen: true },
];

const ROADMAP_PHASES = [
  {
    phase: 'Fase 0',
    title: 'Base Monorepo, NestJS + Swagger y Shell Instagram',
    done: true,
  },
  {
    phase: 'Fase 1',
    title: 'Supabase + Prisma + UsersModule (DI, DTOs y ValidationPipe)',
    done: true,
  },
  {
    phase: 'Fase 2',
    title: 'AuthModule (bcryptjs, JWT, Guards y @CurrentUser)',
    done: true,
  },
  {
    phase: 'Fase 3',
    title: 'PostsModule (Interceptors, subida de imágenes y Feed)',
    done: true,
  },
  {
    phase: 'Fase 4',
    title: 'Likes, Comentarios y Guardados (relaciones N:M)',
    done: false,
  },
  {
    phase: 'Fase 5',
    title: 'Seguidores, Perfil completo y Búsqueda',
    done: false,
  },
  {
    phase: 'Fase 6',
    title: 'Stories 24h y vista tipo Instagram',
    done: false,
  },
];

export default function HomePage() {
  return (
    <div className="space-y-6">
      {/* Tira de Stories reutilizando Avatar + StoryRing */}
      <Card className="px-4 py-4 overflow-x-auto">
        <div
          aria-label="Vista previa de Stories"
          className="flex items-center gap-5 min-w-max"
        >
          {STORY_PREVIEWS.map((story) => (
            <div
              key={story.username}
              className="flex flex-col items-center gap-1.5"
            >
              <Avatar
                username={story.username}
                size="lg"
                hasStory={story.hasStory}
                storySeen={story.seen}
              />
              <span className="text-xs text-ig-muted max-w-[68px] truncate">
                {story.username}
              </span>
            </div>
          ))}
        </div>
      </Card>

      {/* Estado de sesión JWT actual */}
      <SessionBanner />

      {/* Feed real de Instagram */}
      <FeedView />

      {/* Estado en vivo del servidor NestJS y Supabase */}
      <ApiHealthCard />

      {/* Acceso rápido al directorio de usuarios */}
      <Card className="p-5 flex flex-wrap items-center justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-sm font-bold text-ig-text">
            Directorio de Usuarios
          </h2>
          <p className="text-xs text-ig-muted">
            Explora cuentas registradas y prueba editar tu propio perfil con JWT.
          </p>
        </div>

        <Link
          href="/users"
          className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-ig-hover hover:bg-ig-border border border-ig-border text-ig-text transition-colors"
        >
          <Users className="h-4 w-4" />
          Ver Usuarios
        </Link>
      </Card>

      {/* Mapa de progreso de aprendizaje */}
      <Card className="p-5 space-y-4">
        <div>
          <h1 className="text-base font-bold text-ig-text">
            Ruta de Aprendizaje NestJS + Next.js
          </h1>
          <p className="text-xs text-ig-muted mt-0.5">
            Cada fase se construye en <code className="font-mono">dev</code> y
            la revisas en GitHub mediante Pull Request a{' '}
            <code className="font-mono">main</code>.
          </p>
        </div>

        <ul className="divide-y divide-ig-border">
          {ROADMAP_PHASES.map((item) => (
            <li
              key={item.phase}
              className="py-3 flex items-center justify-between gap-3 text-sm"
            >
              <div className="min-w-0">
                <span className="font-semibold text-ig-text mr-2">
                  {item.phase}:
                </span>
                <span className="text-ig-muted">{item.title}</span>
              </div>
              <StatusBadge
                tone={item.done ? 'online' : 'loading'}
                label={item.done ? 'Lista' : 'Pendiente'}
              />
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
